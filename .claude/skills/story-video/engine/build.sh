cd "$(dirname "$0")"
cat _helpers.js _helpers2.js _phone.js _shots.js _rock.js _spon.js > _x.js; cat _base.js _blk.js _school.js _x.js > _mid.js; cat _head.html _mid.js _tail.html > scene.html
sed -i "s/^const KEY=new Set(\[.*\]);/const KEY=new Set([]);/" scene.html
