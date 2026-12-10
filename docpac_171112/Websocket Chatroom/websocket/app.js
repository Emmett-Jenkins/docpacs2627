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
const accessDb = require('./database.js');
const bcrypt = require('bcrypt');

//Session Set Up
const session = require("express-session");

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

function isAuthenticated(req, res, next){
  if (req.session.userId){
    next()
  } else {
    res.redirect('/login')
  }
}

io.on('connection', (socket) => {
  if (socket.request.session.userId){
    socket.userId = socket.request.session.userId;
    socket.username = socket.request.session.username;

    console.log(socket.userId, socket.username);
    console.log('a user connected');
  } else {
    io.in(socket.id).disconnectSockets();
  }
  socket.on("joinRoom", (arg) => {
    console.log(arg); 
    socket.join(arg);
    socket.currentRoom = arg;
  });
});

app.use((req, res, next) => {
  if (req.session.userId){
    let user = accessDb.uGetId(req.session.userId)
    res.locals.username = user.username;
  } else {
    res.locals.username = false
  }
  next()
})

app.get('/', (req, res) => {
  res.locals.title = "Home Page";
  res.status(200).render('index');
});

app.get('/chat', isAuthenticated, (req, res) => {
  res.locals.title = "Socket Chat";
  res.status(200).render('chat');
});

app.get('/register', (req, res) => {
  if (req.session.userId){
    res.redirect('/');
  } else {
    res.locals.title = "Register";
    res.locals.error = false
    res.status(200).render('register');
  }
});

app.post('/register', (req, res) => {
  res.locals.title = "Register Account"
  if (req.body.name.trim() && req.body.passW.trim() && req.body.passW2.trim()){

    if(req.body.passW.trim() == req.body.passW2.trim()){

      if(req.body.name.length >= 3 && req.body.name.length <= 20){
                  
        if(accessDb.uGetUname(req.body.name.trim())){
          res.locals.error = "Username Taken";
          res.status(200).render('register');
        } else {

          bcrypt.hash(req.body.passW.trim(), 10, function (err, hash) {
            if (err) {
              console.error(err);
              return;
            }
            if (hash){
              accessDb.uAdd(req.body.name.trim(), hash);
              let account = accessDb.uGetUname(req.body.name.trim());
              req.session.userId = account.uID;
              req.session.username = account.username;
              res.redirect('/');
            }
          });
 
        }

      } else {
        res.locals.error = "Improper Username Length";
        res.status(200).render('register');
      }

    } else {
      res.locals.error = "Passwords Don't Match, Please Resubmit";
      res.status(200).render('register');
    }

  } else {
    res.locals.error = "Missing Data, Make Sure A Boxes Are Filled";
    res.status(200).render('register');
  }
    
});

app.get('/login', (req, res) => {
  if (req.session.userId){
    res.redirect('/');
  } else {
    res.locals.title = "Log In";
    res.locals.error = false;
    res.status(200).render('login');
  }
});

app.post('/login', (req, res) => {
  res.locals.title = "Log In";
  if(req.body.name.trim() && req.body.passW.trim()){

    if(accessDb.uGetUname(req.body.name.trim())){

      bcrypt.compare(req.body.passW.trim(), accessDb.uGetUname(req.body.name.trim()).password_hash, function (err, result) {
        if (err) {
          console.error(err);
          return;
        }
        if (result) {
          let account = accessDb.uGetUname(req.body.name.trim());
          
          req.session.userId = account.uID;
          req.session.username = account.username;
          
          res.redirect("/");
        } else {
          res.locals.error = 'Incorrect Password';
          res.status(200).render('login');
        }

      });

    } else {
      res.locals.error = 'No Account With Username Exists';
      res.status(200).render('login');
    }

  } else {
    res.locals.error = 'Must Fill All Boxes';
    res.status(200).render('login');
  }
});

app.post('/logout', (req, res) => {
  if (req.session.userId){
    req.session.destroy();
    io.in(req.session.userId).disconnectSockets();
  }
  res.redirect('/');
});

app.use((req, res) => {
  res.locals.title = "404 Error"
  res.status(404).render('error');
})

server.listen(200, () => {
  console.log(`Server running at http://localhost:200/`);
});