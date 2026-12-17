$ErrorActionPreference='Stop'
$ProgressPreference='SilentlyContinue'
Add-Type -AssemblyName System.Drawing
$h='192.168.8.107';$ok=$false;$w='test '
$d=Join-Path $env:USERPROFILE 'Downloads\Marassi Club\print'
$script:f=@((Join-Path $d 'marassi-test.png'))
$script:i=0
$pd=New-Object System.Drawing.Printing.PrintDocument
$pd.PrinterSettings.PrinterName=(Get-Printer | Where-Object { $_.Name -match 'RICOH|C307' -and $_.Name -notmatch 'Fax' } | Select-Object -First 1).Name
$pd.PrintController=New-Object System.Drawing.Printing.StandardPrintController
$pd.DocumentName='Marassi Club'
$pd.add_PrintPage({param($s,$e) $img=[System.Drawing.Image]::FromFile($script:f[$script:i]);$e.Graphics.DrawImage($img,50,50);$img.Dispose();$script:i++;$e.HasMorePages=($script:i -lt $script:f.Count)})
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
