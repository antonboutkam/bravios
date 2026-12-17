param([string]$Repository)
$ErrorActionPreference = 'Stop'
try {
    function Install-Msi($command) {
        $arch = if ($env:PROCESSOR_ARCHITEW6432) { $env:PROCESSOR_ARCHITEW6432 } else { $env:PROCESSOR_ARCHITECTURE }
        if ($arch -notin @('ARM64','AMD64')) { throw "Niet-ondersteunde Windows-architectuur: $arch" }
        [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
        if ($command -eq 'node') {
            $release = Invoke-RestMethod 'https://nodejs.org/dist/index.json' | ForEach-Object { $_ } | Where-Object { $_.lts } | Select-Object -First 1
            $archName = if ($arch -eq 'AMD64') { 'x64' } else { 'arm64' }
            $name = "node-$($release.version)-$archName.msi"
            $base = "https://nodejs.org/dist/$($release.version)"
            $sums = (Invoke-WebRequest "$base/SHASUMS256.txt" -UseBasicParsing).Content
            $line = ($sums -split '\r?\n') | Where-Object { $_ -match ("  " + [regex]::Escape($name) + '$') }
            if (!$line) { throw "Geen controlesom gevonden voor $name" }
            $hash = ($line -split '\s+')[0]
            $url = "$base/$name"
        } else {
            $release = Invoke-RestMethod 'https://api.github.com/repos/cli/cli/releases/latest'
            $asset = $release.assets | Where-Object { $_.name -like "*_windows_$arch.msi" } | Select-Object -First 1
            if (!$asset -or $asset.digest -notmatch '^sha256:[a-f0-9]{64}$') { throw 'Geen GitHub CLI-installatie met controlesom gevonden.' }
            $url = $asset.browser_download_url
            $hash = $asset.digest.Substring(7)
        }
        $file = Join-Path ([IO.Path]::GetTempPath()) ("bravios-" + [guid]::NewGuid() + ".msi")
        try {
            Invoke-WebRequest $url -UseBasicParsing -OutFile $file
            if ((Get-FileHash $file -Algorithm SHA256).Hash -ne $hash) { throw 'De controlesom van de download klopt niet.' }
            $msi = Start-Process msiexec.exe -ArgumentList "/i `"$file`" /passive /norestart" -Wait -PassThru
            if ($msi.ExitCode -notin @(0,3010)) { throw "De installatie stopte met code $($msi.ExitCode)." }
        } finally { if (Test-Path $file) { Remove-Item -LiteralPath $file } }
    }
    function Install-Tool($id, $command, $folder) {
        Write-Host "Installeren van $id..."
        if (!(Get-Command winget -ErrorAction SilentlyContinue)) {
            Install-Msi $command
            $installCode = 0
        } else {
            & winget install --id $id --exact --source winget --accept-package-agreements --accept-source-agreements
            $installCode = $LASTEXITCODE
        }
        $env:Path = "$folder;" + [Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User') + ';' + $env:Path
        if (!(Get-Command $command -ErrorAction SilentlyContinue)) {
            throw "Installatie van $id is niet voltooid (winget $installCode). Start na de installatie het script opnieuw."
        }
    }
    if (!(Get-Command git -ErrorAction SilentlyContinue)) { throw 'Installeer Git voor Windows en probeer opnieuw.' }
    $node = Get-Command node -ErrorAction SilentlyContinue
    if (!$node -or [int]((& node -p 'process.versions.node').Split('.')[0]) -lt 18) {
        Install-Tool 'OpenJS.NodeJS.LTS' 'node' "$env:ProgramFiles\nodejs"
    }
    if (!(Get-Command gh -ErrorAction SilentlyContinue)) {
        Install-Tool 'GitHub.cli' 'gh' "$env:ProgramFiles\GitHub CLI"
    }
    & node "$PSScriptRoot\inleveren.mjs" $Repository
    exit $LASTEXITCODE
} catch {
    Write-Host $_ -ForegroundColor Red
    exit 1
}
