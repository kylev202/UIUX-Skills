W=$1 H=$2 SPP=$3 python3 scene.py $4 "$5" 2>&1 | grep -E "Error|Traceback" ; true
