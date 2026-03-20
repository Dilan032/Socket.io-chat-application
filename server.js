const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// route for static file(index.html)
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/index.html');
});

// socket connecion
io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`); 

    socket.on('chat message', (msg) => {
        // message received from client
        console.log('Received: ' + msg);

        // sent message to all clients
        io.emit('chat message', {
            text: msg, 
            senderId: socket.id
        });
    });

    socket.on('disconnect', () => {
        console.log('User disconnected');
    });
});


const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
