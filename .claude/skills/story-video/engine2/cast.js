import {makeChar} from './ch.js';
export const SP={
niv:{kid:1,seed:3,skin:'#f1b98c',hair:'#1d1512',hairStyle:'curls',shirt:'#17b3ab',hoodie:1,band:'#ffd23f',pants:'#2b56b0',shoes:'#ffffff',socks:['#e63946','#ffd23f'],freckles:1,gap:1,pencil:1,iris:'#4a2412',iris2:'#b8743a'},
uncle:{seed:1,skin:'#e3a273',hair:'#3a2618',hairStyle:'bald',must:'#3a2618',browW:1.5,tank:'#fbfbf6',pants:'#d9302f',shorts:1,flip:'#2f7de0',belly:1,tw:.92,td:.52,hw:.96,noseW:.21,noseH:.2,neck:'#ffcf3d'},
mom:{seed:5,skin:'#efb68c',hair:'#4a2a18',hairStyle:'pony',shirt:'#e02d3c',pants:'#34406b',short:1,shoes:'#ffffff',lash:1,earring:'#ffd23f',iris:'#3d5a22',iris2:'#8cb850',noseW:.13,noseH:.13,tw:.68},
shoshi:{seed:7,skin:'#fbd0ae',hair:'#d3401c',hairStyle:'bigcurls',glasses:'#ffcf1f',shirt:'#8e44c9',skirt:'#6f2fa8',shoes:'#ffcf1f',lash:1,iris:'#1f6b52',iris2:'#5cc79a',noseW:.12,noseH:.12,neck:'#ffffff',tw:.72,browC:'#a8300f'},
moti:{seed:9,skin:'#dc9c6c',hair:'#1d1614',hairStyle:'short',must:'#1d1614',browW:1.3,shirt:'#2f7de0',short:1,buttons:1,collar:'#1f5fb8',pants:'#6b5640',shoes:'#3a2a20',tw:.78,noseW:.2},
gran:{seed:11,skin:'#f3c8a8',hair:'#f4f4f8',hairStyle:'bun',browC:'#d8d8e0',glasses:'#a86ad0',shirt:'#f29cb7',skirt:'#a5668b',shoes:'#7a4a68',wrinkles:1,neck:'#ffffff',tw:.72,hh:.76,iris:'#3a5f9a',iris2:'#86b2ea',leg:.45,buttons:1},
mayor:{seed:13,skin:'#eebb94',hair:'#9aa0aa',hairStyle:'side',browC:'#7d838d',browW:1.4,shirt:'#28304a',jacket:'#28304a',sash:1,pants:'#28304a',shoes:'#17171f',wrinkles:1,noseW:.19,noseH:.2,tw:.84,iris:'#36536e',iris2:'#7fa6c9'},
cop:{seed:15,skin:'#d89a6a',hair:'#1f1814',hairStyle:'short',cap:'#1f3f8f',shirt:'#3b67c4',short:1,badge:1,pants:'#1a2547',shoes:'#111118',tw:.76},
c1:{kid:1,seed:21,skin:'#f6cba6',hair:'#e8b04a',hairStyle:'pony',shirt:'#ff8fb1',pants:'#5a4fcf',short:1,lash:1},
c2:{kid:1,seed:23,skin:'#a86b42',hair:'#1a1210',hairStyle:'short',shirt:'#ff8a1f',pants:'#2a3b4d',short:1},
c3:{seed:25,skin:'#f0bd95',hair:'#5a3a20',hairStyle:'side',shirt:'#2aa86a',pants:'#38405a',short:1},
c4:{seed:27,skin:'#e6ab7e',hair:'#2a1a14',hairStyle:'long',shirt:'#ffc22e',pants:'#3a6a9a',short:1,lash:1},
c5:{kid:1,seed:29,skin:'#efb68c',hair:'#6b3d1f',hairStyle:'bigcurls',shirt:'#6fd0ff',pants:'#c2456b',short:1,lash:1},
c6:{seed:31,skin:'#c98a5c',hair:'#8d8d95',hairStyle:'bald',must:'#8d8d95',shirt:'#f4f4f4',pants:'#7a6a50',short:1,belly:1}};
export const mk=()=>Object.fromEntries(Object.entries(SP).map(([k,v])=>[k,makeChar(v)]));
