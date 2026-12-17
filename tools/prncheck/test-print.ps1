$ErrorActionPreference='SilentlyContinue'
$w=''
try{$pr=Get-CimInstance Win32_Printer -Filter 'Default=TRUE';$pn=$pr.Name;$w+='st0='+$pr.PrinterStatus+' off0='+$pr.WorkOffline+' '
if($pr.WorkOffline){try{Set-CimInstance -InputObject $pr -Property @{WorkOffline=$false};$w+='online-set '}catch{$w+='offline-cant '}}
$h=$null;try{$h=(Get-PrinterPort -Name $pr.PortName).PrinterHostAddress}catch{}
if(-not $h -and "$($pr.PortName)" -match '(\d+\.\d+\.\d+\.\d+)'){$h=$matches[1]}
$mb=[byte[]](@(255)*6+((0xd8,0x61,0x62,0x2a,0xc1,0x29)*16));function Send-Wol{foreach($t in @('255.255.255.255','192.168.8.255')){foreach($pt in @(9,7)){try{$u=New-Object Net.Sockets.UdpClient;$u.EnableBroadcast=$true;[void]$u.Send($mb,$mb.Length,$t,$pt);$u.Close()}catch{}}}}
Send-Wol
if($h){$ok=$false;for($k=0;$k -lt 20 -and -not $ok;$k++){if($k -gt 0 -and $k % 4 -eq 0){Send-Wol};try{$c=New-Object Net.Sockets.TcpClient;$a=$c.BeginConnect($h,9100,$null,$null);$ok=($a.AsyncWaitHandle.WaitOne(1500) -and $c.Connected);$c.Close()}catch{};if(-not $ok){Start-Sleep -Milliseconds 700}};$w+='host='+$h+' wake='+$ok+' '}else{$w+='port='+$pr.PortName+' '}
if($h -match '^\d+\.\d+\.\d+\.\d+$' -and -not $ok){try{$mac=(($mb[6..11]|%{'{0:X2}' -f $_}) -join '-');$pre=($h -replace '\d+$','');$cs=@();2..254|%{try{$t=New-Object Net.Sockets.TcpClient;[void]$t.BeginConnect($pre+$_,9100,$null,$null);$cs+=$t}catch{}};Start-Sleep -Milliseconds 2500;foreach($t in $cs){try{$t.Close()}catch{}};$nb=Get-NetNeighbor -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { "$($_.LinkLayerAddress)" -eq $mac -and "$($_.State)" -notmatch 'Unreachable|Incomplete' } | Select-Object -First 1;if($nb -and $nb.IPAddress -ne $h){$nip=$nb.IPAddress;$w+='moved='+$nip+' ';try{$pp=Get-CimInstance Win32_TCPIPPrinterPort -Filter ("Name='"+$pr.PortName+"'");Set-CimInstance -InputObject $pp -Property @{HostAddress=$nip} -ErrorAction Stop;$h=$nip;$w+='port-fixed '}catch{$w+='port-cant '}}elseif(-not $nb){$w+='notfound '}}catch{$w+='scanerr '}}
foreach($x in @(Get-PrintJob -PrinterName $pn)){if("$($x.JobStatus)" -match 'Error|Paused|Offline'){Resume-PrintJob -InputObject $x;Restart-PrintJob -InputObject $x;$w+='fixold '}}
}catch{$w+='wakeerr '}
$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
Add-Type -AssemblyName System.Drawing
$d=Join-Path $env:USERPROFILE 'Downloads\Marassi Club\print'
$script:f=@((Join-Path $d 'marassi-test.png'))
$script:i=0
$pd=New-Object System.Drawing.Printing.PrintDocument
try{$all=@(Get-CimInstance Win32_Printer | Where-Object { $_.Name -match 'RICOH|C307' -and $_.Name -notmatch 'Fax' });$rp=($all | Where-Object { $_.Default } | Select-Object -First 1);if(-not $rp){$rp=($all | Where-Object { $_.PrinterStatus -ne 1 -and $_.DetectedErrorState -le 2 } | Select-Object -First 1)};if(-not $rp){$rp=Get-CimInstance Win32_Printer | Where-Object { $_.Name -match 'RICOH' -and $_.Name -notmatch 'Fax' } | Select-Object -First 1};if($rp){$pd.PrinterSettings.PrinterName=$rp.Name;if(-not $rp.Default){Invoke-CimMethod -InputObject $rp -MethodName SetDefaultPrinter | Out-Null}}}catch{}
$pd.PrintController=New-Object System.Drawing.Printing.StandardPrintController
$pd.DocumentName='Marassi Club'
$a4=$pd.PrinterSettings.PaperSizes | Where-Object { $_.Kind -eq 'A4' } | Select-Object -First 1
if($a4){$pd.DefaultPageSettings.PaperSize=$a4}
$pd.DefaultPageSettings.Margins=New-Object System.Drawing.Printing.Margins(25,25,25,25)
$pd.add_PrintPage({param($s,$e) $img=[System.Drawing.Image]::FromFile($script:f[$script:i]);$mb=$e.MarginBounds;$r=[Math]::Min($mb.Width/$img.Width,$mb.Height/$img.Height);$w=[int]($img.Width*$r);$h=[int]($img.Height*$r);$e.Graphics.InterpolationMode=[System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic;$e.Graphics.DrawImage($img,[int]($mb.X+($mb.Width-$w)/2),[int]$mb.Y,$w,$h);$img.Dispose();$script:i++;$e.HasMorePages=($script:i -lt $script:f.Count)})
$t0=(Get-Date).AddSeconds(-3)
$pd.Print()
$pn2=$pd.PrinterSettings.PrinterName
$ErrorActionPreference='SilentlyContinue'
Start-Sleep -Seconds 5
$j=@(Get-PrintJob -PrinterName $pn2)
foreach($x in $j){if("$($x.JobStatus)" -match 'Error|Paused|Offline'){Resume-PrintJob -InputObject $x;Restart-PrintJob -InputObject $x}}
$res='PRINTED'
if($h -and -not $ok){$mine=@();for($q=0;$q -lt 3;$q++){Start-Sleep -Seconds 4;$mine=@(Get-PrintJob -PrinterName $pn2 | Where-Object { $_.DocumentName -eq 'Marassi Club' -and $_.SubmittedTime -ge $t0 -and "$($_.JobStatus)" -notmatch 'Printed|Complete|Deleted' });if(-not $mine.Count){break}};if($mine.Count){foreach($x in $mine){try{Remove-PrintJob -InputObject $x}catch{}};Start-Sleep -Seconds 3;foreach($x in @(Get-PrintJob -PrinterName $pn2 | Where-Object { $_.DocumentName -eq 'Marassi Club' -and $_.SubmittedTime -ge $t0 })){try{Remove-PrintJob -InputObject $x}catch{}};$res='NOPRINT';$w+='removed='+$mine.Count+' '}}
$res+' '+$script:f.Count+' '+$pn2+' | '+$w+'| jobs='+$j.Count+':'+(($j|%{"$($_.JobStatus)"}) -join ',')+' | st='+(Get-Printer -Name $pn2).PrinterStatus
