import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({

  userId: {
    type: String,
    required: true
  },

  name: String,
  text: String,

  createdAt: {
    type: Date,
    default: Date.now,
    expires: 604800
  }

});

export default mongoose.model("Message", messageSchema);