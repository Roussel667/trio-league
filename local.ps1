$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$players = __PLAYERS__
$token = Read-Host "Cle de developpement Riot (masquee)" -AsSecureString
$headers = @{"X-Riot-Token" = ([System.Net.NetworkCredential]::new("",$token)).Password.Trim()}
function Read-RiotData([string]$path,[string]$region="americas") {
    Start-Sleep -Milliseconds 1300
    try {
        Invoke-RestMethod -Uri ("https://"+$region+".api.riotgames.com/"+$path) -Headers $headers -MaximumRedirection 0 -TimeoutSec 25
    } catch {
        $code = [int]$_.Exception.Response.StatusCode
        if ($code -eq 429) {
            Start-Sleep -Seconds 125
            Invoke-RestMethod -Uri ("https://"+$region+".api.riotgames.com/"+$path) -Headers $headers -MaximumRedirection 0 -TimeoutSec 25
        } else { throw "Riot HTTP $code" }
    }
}
try {
    $out = @()
    foreach($id in $players) {
        Write-Host $id
        $parts = $id.Split('#')
        try {
            $acc = Read-RiotData ("riot/account/v1/accounts/by-riot-id/"+[uri]::EscapeDataString($parts[0])+"/"+[uri]::EscapeDataString($parts[1]))
            $u = $acc.puuid
            $solo = @(Read-RiotData "lol/match/v5/matches/by-puuid/$u/ids?queue=420&count=100")
            $flex = @(Read-RiotData "lol/match/v5/matches/by-puuid/$u/ids?queue=440&count=100")
            $ids = @(($solo + $flex) | Where-Object {$_ -match '^NA1_[0-9]+$'} | Sort-Object -Property {[long]$_.Substring(4)} -Descending -Unique | Select-Object -First 100)
            $rank = $null
            try { $rank = Read-RiotData "lol/league/v4/entries/by-puuid/$u" "na1" | Where-Object {$_.queueType -eq "RANKED_SOLO_5x5"} | Select-Object -First 1 } catch {Write-Warning "Rang indisponible"}
            $games = @()
            foreach($mid in $ids){
                if($mid -notmatch '^NA1_[0-9]+$'){continue}
                Write-Host "Partie $mid"
                try { $m = (Read-RiotData "lol/match/v5/matches/$mid").info } catch {continue}
                $p = $m.participants | Where-Object {$_.puuid -eq $u}
                if(($m.queueId -notin 420,440) -or !$p -or $m.gameDuration -lt 210){continue}
                $team = @($m.participants | Where-Object {$_.teamId -eq $p.teamId -and $_.puuid -ne $u} | ForEach-Object {$_.puuid})
                $games += @{mid=$mid;ts=$m.gameStartTimestamp;q=$m.queueId;min=($m.gameDuration/60);champ=$p.championName;role=$p.teamPosition;win=$p.win;k=$p.kills;d=$p.deaths;a=$p.assists;cs=($p.totalMinionsKilled+$p.neutralMinionsKilled);dmg=$p.totalDamageDealtToChampions;v=$p.visionScore;team=$team}
            }
            $out += @{id=$id;u=$u;rank=$rank;games=$games}
        } catch {Write-Warning "$id : $($_.Exception.Message)"}
    }
    if($out.Count -gt 0){
        $file = Join-Path $PSScriptRoot "TrioLeague.json"
        ConvertTo-Json -InputObject $out -Depth 8 | Set-Content -Encoding UTF8 -LiteralPath $file
        Write-Host "Importe ce fichier dans TrioLeague : $file"
    }
} finally { $headers.Clear(); $token.Dispose(); Read-Host "Entree pour fermer" }
