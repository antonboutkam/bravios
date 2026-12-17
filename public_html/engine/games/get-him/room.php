<?php
declare(strict_types=1);

function getHimMember(string $character, mixed $appearance, float $now): array {
    return [
        'character' => $character, 'appearance' => roomAppearance($appearance),
        'seen' => $now, 'active' => true, 'input' => roomInput([])
    ];
}

function getHimRoomStatus(array $room, string $token, float $now): array {
    $race = $room['race'];
    $players = array_values(array_map(
        fn(array $member) => array_intersect_key($member, array_flip(['character', 'appearance', 'active'])),
        $race['members']
    ));
    return [
        'mode' => 'get-him',
        'race' => [
            'started' => $race['started'],
            'finished' => ($room['snapshot']['state'] ?? null) === 'won',
            'seconds' => $race['started'] ? 0 : max(0, (int) ceil($race['deadline'] - $now)),
            'players' => $players,
            'index' => array_search($token, array_keys($race['members']), true)
        ]
    ];
}

function handleGetHimRoom(array &$room, array $body, float $now): array {
    $action = $body['action'];
    $race = &$room['race'];
    $members = &$race['members'];
    $token = $body['token'] ?? '';
    $host = is_string($token) && hash_equals($room['host'], $token);
    if ($action !== 'join' && !$host && (!is_string($token) || !isset($members[$token]) || !$members[$token]['active'])) {
        roomFail(403, 'Je bent geen deelnemer meer aan deze race.');
    }
    // Only a member whose heartbeat is still current can count towards starting.
    foreach ($members as $key => &$member) {
        if ($key === $room['host'] || ($key === $token && $action === 'sync') || $now - $member['seen'] < 10) continue;
        if ($race['started']) $member['active'] = false;
        else unset($members[$key]);
    }
    unset($member);

    if ($action === 'leave') {
        if ($host) $room['closed'] = true;
        elseif ($race['started']) $members[$token]['active'] = false;
        else unset($members[$token]);
        return ['closed' => $host];
    }

    if (!$race['started'] && $now >= $race['deadline'] && count($members) >= 2) $race['started'] = true;
    if ($action === 'join') {
        if ($race['started']) roomFail(409, 'Deze race is al begonnen.');
        if ($now >= $race['deadline']) roomFail(409, 'De aanmeldtijd is voorbij. Vraag de maker om extra tijd.');
        if (count($members) >= 4) roomFail(409, 'Deze Get Him-kamer zit vol.');
        $character = $body['character'] ?? $room['character'];
        if (!in_array($character, roomCharacterIds(), true)) roomFail(400, 'Kies een beschikbaar karakter.');
        $token = bin2hex(random_bytes(24));
        $members[$token] = getHimMember($character, $body['appearance'] ?? null, $now);
        return ['code' => $room['code'], 'token' => $token, 'role' => 'guest', 'level' => $room['level']]
            + getHimRoomStatus($room, $token, $now);
    }

    $members[$token]['seen'] = $now;
    if ($host) $room['hostSeen'] = $now;
    else $members[$token]['input'] = roomInput($body['input'] ?? []);
    $command = $body['command'] ?? null;
    if ($command !== null) {
        if (!$host) roomFail(403, 'Alleen de maker kan de race starten of de tijd verlengen.');
        if (!in_array($command, ['start', 'extend'], true)) roomFail(400, 'Onbekende raceactie.');
        if (!$race['started']) {
            if ($command === 'extend') $race['deadline'] = max($now, $race['deadline']) + 60;
            elseif (count($members) >= 2) $race['started'] = true;
        }
    }

    if ($host && $race['started'] && isset($body['snapshot']) && ($room['snapshot']['state'] ?? null) !== 'won') {
        $level = $room['level'];
        $snapshot = roomSnapshot($body['snapshot'], $level['width'], count($level['tiles']), count($members));
        $winner = $snapshot['getHim']['winner'] ?? null;
        $countdown = $snapshot['getHim']['countdown'] ?? null;
        $roster = array_values($members);
        if (!in_array($snapshot['state'], ['playing', 'won'], true)
            || !is_numeric($countdown) || !is_finite((float) $countdown) || $countdown < 0 || $countdown > 2
            || ($snapshot['state'] === 'won'
                ? (!is_int($winner) || !isset($roster[$winner]) || $countdown > 0)
                : $winner !== null)) roomFail(400, 'Ongeldige racestand.');
        foreach ($snapshot['players'] as $index => &$player) {
            if ($player['character'] !== $roster[$index]['character']) roomFail(400, 'Ongeldige deelnemer aan de race.');
            $player['appearance'] = $roster[$index]['appearance'];
        }
        unset($player);
        $room['snapshot'] = $snapshot;
        $room['frame']++;
    }

    $result = ['frame' => $room['frame']] + getHimRoomStatus($room, $token, $now);
    if ($host) {
        $result['inputs'] = array_values(array_map(
            fn(array $member) => $member['active'] && $now - $member['seen'] < .5
                ? $member['input'] : roomInput(['taps' => $member['input']['taps']]),
            $members
        ));
    } else $result['snapshot'] = $room['snapshot'];
    return $result;
}
