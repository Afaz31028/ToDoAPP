const mongoose= require('mongoose');

let taskSchema= mongoose.Schema({
    title: String,
    description:String,
    status:String,
    user:{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    }
})
module.exports=mongoose.model("task", taskSchema);