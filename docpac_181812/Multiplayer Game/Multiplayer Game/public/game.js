const socket = io();
    
//Game Control
var joiner = document.getElementById("joiner");
var slider = document.getElementById("myRange");
var output = document.getElementById("demo");
var submitter = document.getElementById("submitter");
var form = document.getElementById("gameAction");

output.innerHTML = slider.value * 15;

slider.oninput = function() {
    output.innerHTML = this.value * 15;
}

form.addEventListener("submit", function(event){
    event.preventDefault()
       console.log('CCCCC');
});

//Server Communication
socket.on('connect', function(){
    socket.on('joinedSearch', (arg) =>{
        console.log('new player searching for a game')
        document.getElementById('connection').textContent = JSON.stringify(arg) + ' People Looking For Game'
    })
    socket.on('leftSearch', (arg) =>{
        console.log('a player has stopped searching for a game')
        document.getElementById('connection').textContent = JSON.stringify(arg) + ' People Looking For Game'
    })
    socket.on('leftSearch', (arg) =>{
        console.log('a player has stopped searching for a game')
        document.getElementById('connection').textContent = JSON.stringify(arg) + ' People Looking For Game'
    })
    socket.on('updateSearch', (arg) =>{
        console.log('a player has stopped searching for a game')
        document.getElementById('connection').textContent = JSON.stringify(arg) + ' People Looking For Game'
    })
    socket.on('gameFound', (arg) =>{
        console.log('Game Found' + JSON.stringify(arg));
        joiner.disabled = true
        socket.emit("acceptGame", arg)
        socket.emit("update")
    })
    console.log(socket.id)
    socket.emit("update")
})
    
socket.on('disconnect', function(){
    console.log('BBBBB');
})