
const mongoose = require('mongoose');


// token_Black_List_Schema
const tokenBlacklistSchema = new mongoose.Schema({
    
    token: {
        type: String,
        required: [true , 'Token is required for blacklisting'],
        unique: true,
    },

    expiresAt: {
        type: Date,
        required: true,
    }
}, {
    timestamps: true
});

// Automatically delete expired tokens
// index is used to create a index on the expiresAt field

tokenBlacklistSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

const tokenBlacklistModel = mongoose.model( 'tokenBlacklist', tokenBlacklistSchema );

module.exports = tokenBlacklistModel;
