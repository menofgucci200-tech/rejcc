#!/bin/bash
# Version verticale (téléphone) du film de présentation : SP=<dossier de travail> ./produire-vertical.sh
# À lancer après cap-mobile.js et rec.js vhome.
set -e
cd "$(dirname "$0")"; S=$PWD; D=$SP/film-v; O=$S/../REJCC-presentation-plateforme-9x16-voix; mkdir -p $D; export MOBILE=1
cd $D; python3 $S/voix.py; python3 $S/music.py; python3 $S/mix.py; python3 $S/vtt.py $S/../REJCC-presentation-plateforme-9x16.fr.vtt; cd $S
rm -rf $D/fr; FIN=$(python3 -c "import json;print(json.load(open('$D/cues.json'))['end'])"); M=$(python3 -c "print(round($FIN/2))")
node --experimental-websocket render.js frames $D/fr 0 $M & P1=$!; sleep 2; node --experimental-websocket render.js frames $D/fr $M & P2=$!; wait $P1; wait $P2
python3 -c "import os;n=len(os.listdir('$D/fr'));v=round($FIN*30);assert abs(n-v)<3,f'rendu incomplet : {n} images sur {v}'"
ffmpeg -y -loglevel error -framerate 30 -i $D/fr/f%05d.jpg -i $D/mix_voix.wav -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -color_range tv -c:a aac -b:a 160k -movflags +faststart -shortest $O.mp4
# Version légère pour le site (720 × 1280) : lecture sur un téléphone, en données mobiles
ffmpeg -y -loglevel error -i $O.mp4 -vf scale=720:1280:flags=lanczos -c:v libx264 -preset slow -crf 24 -pix_fmt yuv420p -c:a aac -b:a 112k -movflags +faststart $D/plateforme-rejcc-9x16.mp4
ffmpeg -y -loglevel error -ss 9 -i $O.mp4 -frames:v 1 -vf scale=720:-2 -q:v 4 $D/plateforme-rejcc-9x16.jpg
rm -rf $D/fr; ffprobe -v error -show_entries format=duration,size -of csv $O.mp4; ls -la $D/plateforme-rejcc-9x16.*
