#!/bin/bash
# Join segments, mix narration over ducked music, normalize to -14 LUFS, compress for upload.
# usage: bash tools/finalize.sh <story_id>   -> out/<id>/final.mp4 (<= ~25 MB)
set -e; S=$1; D=out/$S
ls $D/seg/s*.mp4 | grep -v tmp | sort | sed "s#^#file '$PWD/#;s#\$#'#" > $D/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $D/list.txt -c copy $D/video_only.mp4
if [ -f $D/vo.wav ]; then
ffmpeg -v error -y -i $D/music.wav -i $D/vo.wav -filter_complex "[1:a]highpass=f=80,acompressor=threshold=-20dB:ratio=3:attack=5:release=80,volume=3dB,aformat=channel_layouts=stereo,asplit=2[v1][v2];[0:a]acompressor=threshold=-22dB:ratio=4:attack=10:release=200,volume=-1dB[m];[m][v1]sidechaincompress=threshold=0.04:ratio=6:attack=15:release=250[md];[md][v2]amix=inputs=2:normalize=0,alimiter=limit=0.95" -ar 44100 $D/mix.wav
else cp $D/music.wav $D/mix.wav; fi
ffmpeg -v error -y -i $D/video_only.mp4 -i $D/mix.wav -map 0:v -map 1:a -c:v libx264 -crf 23 -preset veryfast -maxrate 4M -bufsize 8M -pix_fmt yuv420p -c:a aac -b:a 160k -af "loudnorm=I=-14:TP=-1.5:LRA=11" -ar 44100 -shortest -movflags +faststart $D/final.mp4
ls -la $D/final.mp4; ffprobe -v error -show_entries format=duration -of csv=p=0 $D/final.mp4
