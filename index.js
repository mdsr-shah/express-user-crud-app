const {faker} = require ('@faker-js/faker');
const mysql = require('mysql2');
const uuid = require("uuid");
const express = require('express');
const app = express();
const path = require('path');
const methodOverride = require("method-override");

app.use(methodOverride("_method"));
app.use(express.urlencoded({extended: true}))
app.set("view engine","ejs");
app.set("views", path.join(__dirname,"/views"));

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    database: 'my_db',
    password: 'mdsrshah7'
});


// try{
// connection.query("SHOW TABLES",(error,result)=>{
//     if(err) throw err;
//     console.log(res);
// });
// } catch(err){
//     console.log(err);
// // }
//  let queryy = "INSERT INTO user2(id, username, email, password) VALUES ?"
// let user1 = [["098","admin","admin@gmail.com","admin234"],
//              ["456","hotel","hotel@gmail.com","hotel456"]];

// try{
// connection.query(queryy,[user1],(error,result)=>{
//     if(error) throw error;
//     console.log(result);
// });
// } catch(error){
//     console.log(error);
// };


// INSERTING DATA IN BULKS
let getRandomUser = ()=>{ 
    return [
        faker.string.uuid(),
        faker.internet.username(),
        faker.internet.email(),
        faker.internet.password(),
    ];
};



app.get("/",(req,res)=>{
    let q = "SELECT count(*) FROM user2";
    try{
        connection.query(q,(error,result)=>{
        if(error) throw error;
        let count = result[0]["count(*)"];
        res.render("home.ejs",{count}); 
});
} catch(error){
    console.log(error);
    res.send("There was DB error");
    }
});

// Creating Route
app.get("/show",(req,res)=>{
    let que = "SELECT * FROM user2";
    try{
        connection.query(que,(error,users)=>{
            if(error) throw error;
            res.render("show.ejs",{users});
        });
    } catch (error){
        console.log("database error!")
        res.send("Database error!")
    }
});

//Edit route
app.get("/user/:id/edit",(req,res)=>{
    let {id} = req.params;
    let queryy = `SELECT * FROM user2 WHERE id='${id}'`;
    try{
        connection.query(queryy,(error,result)=>{
            if(error) throw error;
            let user = result[0];
            res.render("edit.ejs",{user});
        });
    } catch (error){ 
        console.log("error at database");
        res.send("error at database");
    }
});

//Update route
app.patch("/user/:id",(req,res)=>{
    let {id} = req.params;
    let {password: formPass , username:newUsername} = req.body;
    let queryy = `SELECT * FROM user2 WHERE id='${id}'`;
    try{
        connection.query(queryy,(error,result)=>{
            if(error) throw error;
            let user = result[0];
            if(formPass!=user.password){
                res.send("Wrong Password");
            }else{
                let q2= `UPDATE user2 SET username= '${newUsername}' WHERE id = '${id}'`;
                connection.query(q2,(err,result)=>{
                    if(err) throw err;
                    res.redirect("/show");
                })
            }
        });
    } catch (error){ 
        console.log("error at database");
        res.send("error at database");
    }
});

//Add User
app.get("/add",(req,res)=>{
    res.render("add.ejs");
})

app.post("/show",(req,res)=>{
    let {username, email, password} = req.body;
    let id = uuid.v4();
    let query = `INSERT INTO user2(id, username, email,password) VALUES ('${id}', '${username}','${email}','${password}')`;
        try{
        connection.query(query,(error,result)=>{
            if(error) throw error;
            console.log(result)
            res.redirect("/show");
        });
    } catch (error){ 
        console.log("error at database");
        res.send("error at database");
    }
});

app.get("/delete/:id",(req,res)=>{
    res.render("delete.ejs", { id: req.params.id });
});

app.delete("/user/:id",(req,res)=>{
    let{id} = req.params;
     let {password: formPass , email:newEmail} = req.body;
     let queryy = `SELECT * FROM user2 WHERE id='${id}'`;
    try{
        connection.query(queryy,(err,result)=>{
            if(err) throw err;
            let user = result[0];
            if(formPass!=user.password || user.email!= newEmail){
                res.send("Incorrect Email or Password");
            } else{
                let query = `DELETE FROM user2 WHERE id = '${id}'`
                connection.query(query,(err,result)=>{
                    if (err) throw err;
                    console.log(result);
                    res.redirect("/show");
                })
            }
        })
    } catch(err){
        res.send("error at database");
    }
})

app.listen(8080,()=>{
    console.log("Server is running");
});

// connection.end();
