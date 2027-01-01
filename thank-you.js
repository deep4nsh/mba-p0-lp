'use strict';
const thankYouMode=new URLSearchParams(window.location.search).get('mode');
if(thankYouMode==='preview'){
 document.getElementById('thank-you-title').textContent='Thank you for exploring MBA Wallah.';
 document.getElementById('thank-you-message').textContent='Your form is complete. Keep exploring the batches and plan your CAT 2027 preparation.';
 const note=document.getElementById('preview-note');
 note.textContent='Preview mode: your details have not been sent. Callback requests will be enabled when the form is connected.';
 note.hidden=false;
}else if(thankYouMode==='submitted'){
 document.getElementById('thank-you-title').textContent='Thank you! You’re one step closer.';
 document.getElementById('thank-you-message').textContent='Your counselling request has been received. The MBA Wallah team will contact you on the mobile number you provided.';
}
