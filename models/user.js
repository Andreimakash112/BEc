const { default: mongoose } = require('mongoose');
const moongoose = require('moongoose');
 const userShema = new mongoose.Schema({

Login:{type:String, required:true,unique:true},
password :{type:String, required:true},
fio:{type:String, required:true},
phoneNumber:{type:String, required:true,unique:true},
email:{type:String, required:true,unique:true},
userStatus:{type:String,  default:'1'}
 })