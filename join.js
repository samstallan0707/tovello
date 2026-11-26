'use strict';
const form=document.querySelector('#join-form');
const code=document.querySelector('#code');
const result=document.querySelector('#join-result');
code.addEventListener('input',()=>{code.value=code.value.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);});
form.addEventListener('submit',e=>{e.preventDefault();result.hidden=false;result.textContent='Preview only: live multiplayer is not connected, so no room was joined. Your details have not been sent or saved.';});
