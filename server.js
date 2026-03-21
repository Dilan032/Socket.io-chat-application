const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const admin = require('firebase-admin');
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL: "https://my-chat-app-3aef3-default-rtdb.firebaseio.com"
});

const db = admin.database();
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

    db.ref('messages').once('value', (snapshot) => {
        const historyData = snapshot.val();
        if (historyData) {
            socket.emit('load history', historyData);
        }
    });

    socket.on('chat message', (incomingData) => {
        const messageData = {
            text: incomingData.text,
            senderId: incomingData.senderId, 
            timestamp: admin.database.ServerValue.TIMESTAMP
        };

        db.ref('messages').push(messageData, (error) => {
            if (!error) {
                io.emit('chat message', messageData);
            }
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