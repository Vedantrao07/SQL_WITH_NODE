const {faker}=require("@faker-js/faker");
const mysql=require("mysql2");
const express=require("express");
const app=express();
const path=require("path");
const mo=require("method-override");

app.use(mo("_method"));
app.use(express.urlencoded({extended:true}));
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"/views"));
const connection=mysql.createConnection({
    host:"localhost",
    user:"root",
    database:'delta_app',
    password:"root"
});

let getRandomUser=()=>{
    return[
        faker.string.uuid(),
        faker.internet.username(),
        faker.internet.email(),
        faker.internet.password()
];
};

//home route
app.get("/",(req,res)=>{
    let q=`select count(*) from user`;
    try{
        connection.query(q,(err,result)=>{
         if(err) throw err;
         let count=result[0]["count(*)"];
         res.render("home.ejs",{count});
    });
    }catch(err){
        console.log(err);
        res.send("some error");
    }
    });

//show route
app.get("/user",(req,res)=>{
    let q="select * from user";
    try{
        connection.query(q,(err,users)=>{
         if(err) throw err;
         //console.log(result)
         res.render("show.ejs",{users});
    });
    }catch(err){
        console.log(err);
        res.send("some error");
    }
    });

//Edit route
app.get("/user/:id/edit",(req,res)=>{
    let {id}=req.params;
    let q=`select * from user where id='${id}'`;

    try{
        connection.query(q,(err,result)=>{
         if(err) throw err;
         let user=result[0];
         res.render("edit.ejs",{user});
    });
    }catch(err){
        console.log(err);
        res.send("some error");
    }
});

//update (DB)route

app.patch("/user/:id",(req,res)=>{
    let {id}=req.params;
    let {password:formPass,username:newUsername}=req.body;
    let q=`select * from user where id='${id}'`;


    try{
        connection.query(q,(err,result)=>{
         if(err) throw err;
         let user=result[0];
         if(formPass!=user.password){
            res.send("WRONG password");
         }else{
            let q2=`update user set username='${newUsername}' where id='${id}'`;
            try{
            connection.query(q2,(err,result)=>{
                if(err) throw err;
                res.redirect("/user");
            });
            }catch(err){
                console.log(err);
                res.send("error in update");
            }
         }
    });
    }catch(err){
        console.log(err);
        res.send("some error");
    }
});

//add new user
app.get("/user/new",(req,res)=>{
    res.render("add.ejs");
});

app.post("/user/new",(req,res)=>{
    let {id,username,email,password}=req.body;
    let q="insert into user(id,username,email,password) values (?,?,?,?)";

    try{
        connection.query(q,[id,username,email,password],(err,result)=>{
            if(err) throw err;
            res.redirect("/user");
        });
    }catch(err){
        console.log(err);
        res.send(err);
    }
});

app.delete("/user/:id",(req,res)=>{
    let {id}=req.params;

    let q=`delete from user where id=?`;
    try{
        connection.query(q,[id],(err,result)=>{
            if(err) throw err;
            res.redirect("/user");
        });
    }catch(err){
        console.log(err);
        res.send(err);
    }
});

app.listen("8080",()=>{
    console.log("app listen");
});






