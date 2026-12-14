#!/bin/bash
# Produit le film d'un espace : SP=<dossier de travail> [MOBILE=1] ./produire.sh <espace>   (après enregistrer.js)
set -e
cd "$(dirname "$0")"; S=$PWD; FP=$S/../../film-presentation/source; N=$1; E=$1${MOBILE:+-v}; D=$SP/tuto/$E; SUF=${MOBILE:+-mobile}
python3 montage.py $N; cd $D
B=$(python3 -c "import json;n=int(json.load(open('cues.json'))['end']/2.4);print(f'4,{n*28//100},{n*56//100},{n*63//100},{n-7}')")
SECTIONS=$B python3 $FP/music.py; MUSIQUE_DB=-18 python3 $FP/mix.py; python3 $FP/vtt.py $S/../REJCC-$N$SUF.fr.vtt
cd $S; rm -rf $D/fr; FIN=$(python3 -c "import json;print(json.load(open('$D/cues.json'))['end'])"); M=$(python3 -c "print(round($FIN/2))")
node --experimental-websocket rendu.js $E frames $D/fr 0 $M & P1=$!; sleep 2; node --experimental-websocket rendu.js $E frames $D/fr $M & P2=$!; wait $P1; wait $P2
python3 -c "import os;n=len(os.listdir('$D/fr'));v=round($FIN*30);assert abs(n-v)<3,f'rendu incomplet : {n} images sur {v}'"
ffmpeg -y -loglevel error -framerate 30 -i $D/fr/f%05d.jpg -i $D/mix_voix.wav -c:v libx264 -preset medium -crf 21 -pix_fmt yuv420p -color_range tv -c:a aac -b:a 160k -movflags +faststart -shortest ../REJCC-$N$SUF.mp4
ffmpeg -y -loglevel error -ss 7 -i ../REJCC-$N$SUF.mp4 -frames:v 1 -q:v 3 ../REJCC-$N$SUF.jpg
rm -rf $D/fr; ffprobe -v error -show_entries format=duration,size -of csv ../REJCC-$N$SUF.mp4
