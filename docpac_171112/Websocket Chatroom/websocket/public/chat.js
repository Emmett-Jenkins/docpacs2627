const socket = io();

const connect = document.getElementById('connection');
const submitN = document.getElementById("submitN");
const roomC = document.getElementById("roomC");
const sendM = document.getElementById("sendM");

sendM.addEventListener("submit", function(event){
  event.preventDefault()
  console.log('CCCCC');
});

roomC.addEventListener("submit", function(event){
  event.preventDefault()
  socket.emit("hello", "world");
  console.log('DDDDD');
});

socket.on('connect', function(){
    console.log('AAAAA');
    connect.innerHTML = 'You Are Connected';
    submitN.disabled = false;
    sendM.disabled = false;
})

socket.on('disconnect', function(){
    console.log('BBBBB');
    connect.innerHTML = 'You Are Disconnected';
    submitN.disabled = true;
    sendM.disabled = true;
})