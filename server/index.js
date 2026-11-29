import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import pool from "./db.js";

const typeDefs = readFileSync(
    join(import.meta.dirname, "./schema.graphql"),
    "utf-8",
);

const classrooms = [
    {
        id: "Packard-101",
        building: "Packard",
        roomNumber: "101",
        capacity: 500,
    },
    {
        id: "Hewlett-100",
        building: "Hewlett",
        roomNumber: "100",
        capacity: 1000,
    },
];

const departments = [
    {
        id: "Chemistry",
        name: "Chemistry",
        building: "Morse",
        budget: 500000.38,
    },
    {
        id: "Physics",
        name: "Physics",
        building: "Code",
        budget: 40000.38,
    },
];

const instructors = [
    {
        id: "01",
        name: "Razia Rashed",
        deptName: "Chemistry",
        salary: 360599.99,
    },
    {
        id: "02",
        name: "Aniya Amah Alnur",
        deptName: "Physics",
        salary: 29999.99,
    },
];

const courses = [
    {
        id: "01",
        title: "Introduction to Chemistry",
        deptName: "Chemistry",
        credits: 3,
    },
    {
        id: "02",
        title: "Introduction to Physics",
        deptName: "Physics",
        credits: 3,
    },
];

const resolvers = {
    Query: {
        students: async () => {
            const [rows] = await pool.query(`
                SELECT 
                    ID AS id, 
                    name, 
                    dept_name AS deptName, 
                    tot_cred AS totalCredits 
                FROM student  
            `);
            return rows;
        },
        classrooms: () => classrooms,
        departments: () => departments,
        instructors: () => instructors,
        courses: () => courses,
    },
};

const server = new ApolloServer({
    typeDefs,
    resolvers,
});

const { url } = await startStandaloneServer(server, {
    listen: { port: 4000 },
});

console.log(`Server ready at: ${url}`);
