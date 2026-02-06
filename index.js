import express from "express";
import { collectionName, connection } from "./dbconfig.js";
import { ObjectId } from "mongodb";
import cors from "cors";

const app = express();

app.use(express.json());
app.use(cors());
app.use(express.urlencoded({ extended: true }));
app.post("/add-task", async (req, res) => {
  const db = await connection();
  const collection = await db.collection(collectionName);
  const result = await collection.insertOne(req.body);
  if (result) {
    res.send({
      message: "Task added successfully",
      success: true,
      result: result,
    });
  } else {
    res.send({
      message: "Task not added successfully",
      success: false,
    });
  }
});

app.get("/tasks", async (req, res) => {
  const db = await connection();
  const collection = await db.collection(collectionName);
  const result = await collection.find().toArray();
  if (result) {
    res.send({
      message: "Task List Futched successfully",
      success: true,
      result: result,
    });
  } else {
    res.send({
      message: "Can't get task list",
      success: false,
    });
  }
});

app.delete("/delete-task/:id", async (req, res) => {
  const id = req.params.id;
  console.log(id);
  const db = await connection();
  const collection = await db.collection(collectionName);
  const result = await collection.deleteOne({ _id: new ObjectId(id) });
  if (result) {
    res.send({
      message: "Task deleted successfully",
      success: true,
      result: result,
    });
  } else {
    res.send({
      message: "Task not deleted successfully",
      success: false,
    });
  }
});

app.get("/task/:id", async (req, res) => {
  const id = req.params.id;
  const db = await connection();
  const collection = await db.collection(collectionName);
  const result = await collection.findOne({ _id: new ObjectId(id) });
  if (result) {
    res.send({
      message: "Task fetched successfully",
      success: true,
      result: result,
    });
  } else {
    res.send({
      message: "Can't get task list",
      success: false,
    });
  }
});

app.patch("/update-task/:id", async (req, res) => {
  try {
    const id = req.params.id;
    const db = await connection();
    const collection = await db.collection(collectionName);

    // Remove _id from the update object
    const updates = { ...req.body };
    delete updates._id;

    const result = await collection.updateOne(
      { _id: new ObjectId(id) },
      { $set: updates },
    );

    if (result.modifiedCount > 0) {
      res.send({
        message: "Task updated successfully",
        success: true,
        result: result,
      });
    } else {
      res.send({
        message: "Task not updated successfully",
        success: false,
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).send({
      message: "Internal Server Error",
      success: false,
      error: err.message,
    });
  }
});

app.delete("/delete-multiple", async (req, res) => {
  const ids = req.body;
  const objectIds = ids.map((item) => new ObjectId(item));
  const db = await connection();
  console.log(ids);
  const collection = await db.collection(collectionName);
  const result = await collection.deleteMany({ _id: { $in: objectIds } });
  if (result) {
    res.send({
      message: "Tasks deleted successfully",
      success: true,
      result: result,
    });
  } else {
    res.send({
      message: "Task not deleted successfully",
      success: false,
    });
  }
});

app.listen(3000);
