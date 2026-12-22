import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import pool from "./db.js";

const typeDefs = readFileSync(
    join(import.meta.dirname, "./schema.graphql"),
    "utf-8",
);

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
        classrooms: async () => {
            const [rows] = await pool.query(`
                SELECT
                    CONCAT(building, '-', room_number) AS id,
                    building,
                    room_number AS roomNumber,
                    capacity
                FROM classroom
            `);
            return rows;
        },
        departments: async () => {
            const [rows] = await pool.query(`
                SELECT
                    dept_name AS id,
                    dept_name AS name,
                    building,
                    budget
                FROM department
            `);
            return rows;
        },
        instructors: async () => {
            const [rows] = await pool.query(`
                SELECT
                    ID AS id,
                    name,
                    dept_name AS deptName,
                    salary
                FROM instructor
            `);
            return rows;
        },
        courses: async () => {
            const [rows] = await pool.query(`
                SELECT
                    course_id AS id,
                    title,
                    dept_name AS deptName,
                    credits
                FROM course
            `);
            return rows;
        },
    },
    Student: {
        department: async (parent) => {
            const [rows] = await pool.query(
                `
                SELECT
                    dept_name AS id,
                    dept_name AS name,
                    building,
                    budget
                FROM department
                WHERE dept_name = ?
                `,
                [parent.deptName],
            );
            return rows[0];
        },
        courses: async (parent) => {
            const [rows] = await pool.query(
                `
                SELECT DISTINCT c.course_id AS id, c.title, c.dept_name AS deptName, c.credits
                FROM takes t
                JOIN course c
                ON t.course_id = c.course_id
                WHERE t.ID = ?
                `,
                [parent.id],
            );
            return rows;
        },
    },
    Department: {
        students: async (parent) => {
            const [rows] = await pool.query(
                `
                SELECT
                    ID AS id,
                    name,
                    dept_name AS deptName,
                    tot_cred AS totalCredits
                FROM student
                WHERE dept_name = ?
                `,
                [parent.name],
            );
            return rows;
        },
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
