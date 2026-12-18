//Server Init
const express = require('express');
const app = express();

const http = require('http');
const server = http.createServer(app);

const { Server } = require('socket.io');
const io = new Server(server);

const path = require('path');
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));
app.set('view engine', 'ejs');

//Session Set Up
const session = require("express-session");
const { log } = require('console');

const sessionMiddleware = session({
  secret: 'keyboard cat',
  resave: false,
  saveUninitialized: true,
  cookie: { 
    httpOnly: true,
    sameSite: true
  },
})

app.use(sessionMiddleware);

io.engine.use(sessionMiddleware);

//Game Set-Up
var games = []

class Game {
  constructor(p1, p2, id) {
    this.id = id;
    this.players = [p1, p2];
    this.decks = [[0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0]]
    this.winnings = [[], []]
    this.slammers = [0, 0]
    this.tower = []
  }
  towerCheck(angle){
    let rng = Math.floor(Math.random() * 20);
    let thresholds = []

    if (angle == 1){
      thresholds = [3, 13, 14, 16, 17, 19]
    } else if (angle == 2){
      thresholds = [5, 8, 13, 15, 16, 18]
    } else if (angle == 3){
      thresholds = [6, 8, 12, 14, 16, 18]
    } else if (angle == 4){
      thresholds = [8, 9, 13, 15, 17, 18]
    } else if (angle == 5){
      thresholds = [10, 10, 15, 16, 18, 18]
    } else {
      thresholds = [13, 13, 14, 15, 15, 16]
    }

    //Knock Cards Off The Top Depending On RNG
  }
  finishCheck(angle, toughness){
    let rng = Math.floor(Math.random() * 20);
    let threshold = 0

    if (angle == 1){
      threshold = 15
    } else if (angle == 2){
      threshold = 14
    } else if (angle == 3){
      threshold = 13
    } else if (angle == 4){
      threshold = 12
    } else if (angle == 5){
      threshold = 11
    } else {
      threshold = 10
    }

    if (rng >= threshold + toughness){
      return 1
    } else {
      return 0
    }
  }
  topoff(player){
    let a = this.decks[player];
    if (a.length){
      let b = a.pop();
      this.tower.push(b);
    } else {
      //Critical Status
    }
  }
}

io.on('connection', (socket) => {
  console.log('user connect :)');
  socket.on('disconnect', () => {
    console.log('user unconnect :(');
    for (i = 0; i < games.length; i++){
      if (games[i].players[0] == socket.id){
        //They Lose Opponent Wins
      } else if(games[i].players[0] == socket.id){
        //They Lose Opponent Wins
      }
    }
    socket.leave("roomSearch")
  });
  socket.on("joinGame", (arg) => {
    if (socket.rooms.has('roomSearch')) {
        io.emit('leftSearch', io.of("/").adapter.rooms.get("roomSearch")?.size - 1 || 0);
        socket.leave('roomSearch');
    } else {
        socket.join('roomSearch');
        io.emit('joinedSearch', io.of("/").adapter.rooms.get("roomSearch")?.size || 0);
        if (io.of("/").adapter.rooms.get("roomSearch")?.size >= 2){

          //Stolen Code :P
          var x = io.of("/").adapter.rooms.get("roomSearch")

          var it = x.values();

          var first = it.next();
          var second = it.next();

          var value = first.value;
          var value2 = second.value;

          //Get Game Value + Connect Players
          let gameNum = games.length; 
          games.push(new Game(value, value2, gameNum))

          io.to(value).emit("gameFound", gameNum);
          io.to(value2).emit("gameFound", gameNum);
        }
    }
  });
  socket.on('acceptGame', (arg) =>{
    socket.leave("roomSearch")
    socket.join(JSON.stringify(arg))
    console.log(socket.rooms);
  })
  socket.on('update', (arg) =>{
    io.emit('updateSearch', io.of("/").adapter.rooms.get("roomSearch")?.size || 0);
  })
  socket.on('thrown', (arg) =>{
    io.emit('updateSearch', io.of("/").adapter.rooms.get("roomSearch")?.size || 0);
  })
});

//Server Routes
app.use((req, res, next) => {
  res.locals.id = req.sessionID;
  next();
})

app.get('/', (req, res) => {
  res.status(200).render('coolpage');
});

app.use((req, res) => {
  res.status(404).send('Page Not Found, 404 error')
})

server.listen(200, () => {
  console.log(`Server running at http://localhost:200/`);
});