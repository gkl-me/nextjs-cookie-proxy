"use client"

import axios from "axios"
import { useEffect } from "react"

export interface User{
    name:string,
    email:string
}

export default function Display({data}:{
    data:User[]
}) {

    useEffect(() => {
        const get = async() => {
            try {
                const res = await axios.get('/api')
                console.log(res.data)
            } catch (error) {
                console.log("demo error api ",error)
            }
        }
        get()
    },[])

    console.log("display running")


  return (
    <div>
        {data.map((d,index) => {
            return <div key={index}>
                <p>Name:{d.name}</p>
                <p>Email:{d.email}</p>
            </div>
        })}

        <div>
            <input type="text" />
        </div>
        
    </div>
  )
}
