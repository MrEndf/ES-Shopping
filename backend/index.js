import express from 'express'
import mysql from "mysql2"
import cors from "cors"
import jwt from "jsonwebtoken"
import bcrypt from "bcrypt"
import dns from 'node:dns'
import dotenv from "dotenv"
import cookieParser from 'cookie-parser'

dns.setServers(['8.8.8.8', '8.8.4.4'])

dotenv.config({
    path: './.env'
})

import './config/db.js'

const app = express()
app.use(express.json())
app.use(cors({
    origin: ["http://localhost:3000"],
    methods: ["POST", "GET"],
    credentials: true
}))
app.use(cookieParser())

//Import des routes
import userRouter from './Routes/user.route.js'
import productRouter from './Routes/product.route.js'
import searchRouter from './Routes/search.route.js'
import orderRouter from './Routes/order.route.js'

//Déclaration des routes
app.use('/api/users', userRouter)
app.use('/api/products', productRouter)
app.use('/api/search', searchRouter)
app.use('/api/orders', orderRouter)

app.listen(process.env.PORT, ()=>{
    console.log("Running")
})