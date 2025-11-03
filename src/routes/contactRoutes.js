import express, { Router } from "express";
import _db from "../db.js";
const router = Router();

// Create Contact
router.post("/", (req, res) => {
  const { firstname, lastname, email, phonenumber } = req.body;
  // if (!firstname || !lastname || email || phonenumber) {
  //   return res.status(404).json({ message: "Field can not be empty" });
  // }

  const getExistingUserName = _db.prepare(
    `SELECT * FROM contacts WHERE firstname = ? AND lastname = ?`
  );
  const existingUsername = getExistingUserName.get(firstname, lastname);

  if (existingUsername)
    return res.status(401).json({ message: "username already existing" });

  const getExistingContacts = _db.prepare(
    `SELECT * FROM contacts WHERE email =? AND phonenumber = ?`
  );
  const existingContact = getExistingContacts.get(email, phonenumber);
  if (existingContact)
    return res
      .status(401)
      .json({ message: "Email and Phonenumber already existing" });

  const insertConstact = _db.prepare(
    `INSERT INTO contacts (user_id, firstname, lastname, email, phonenumber) VALUES(?,?,?,?,?)`
  );

  const result = insertConstact.run(
    req.userID,
    firstname,
    lastname,
    email,
    phonenumber
  );
  res.status(201).json({
    id: result.lastInsertRowid,
    firstname,
    lastname,
    email,
    phonenumber,
  });
});

//Get Contacts
router.get("/", (req, res) => {
  try {
    const getContacts = _db.prepare(`SELECT * FROM contacts WHERE user_id = ?`);
    const contacts = getContacts.all(req.userID);
    if (!contacts)
      return res.status(401).json({ message: "contacts not found" });
    res.status(200).json({ contacts });
  } catch (error) {
    console.log(error.message);
    return res.status(500).json({ contacts });
  }
});

// Get Contact By Id
router.get("/:id", (req, res) => {
  const { id } = req.params;
  try {
    const getContactById = _db.prepare(`SELECT * FROM contacts WHERE id =?`);
    const existingContact = getContactById.get(id);
    if (!existingContact)
      return res.status(404).json({ message: "Contact not found" });

    res.status(200).json({ existingContact });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Server error" });
  }
});

//Update Contact
router.put("/:id", (req, res) => {
  const { id } = req.params;
  const { firstname, lastname, email, phonenumber } = req.body;
  try {
    const updateContact = _db.prepare(`SELECT * FROM contacts WHERE id =?`);
    const getContactId = updateContact.get(id);
    if (!getContactId)
      return res.status(404).json({ message: "contact not found" });

    const updateContacts = _db.prepare(
      `UPDATE contacts SET firstname =?, lastname =?, email =?, phonenumber =? WHERE id =?`
    );
    const result = updateContacts.run(
      firstname,
      lastname,
      email,
      phonenumber,
      id
    );
    console.log(result);
    res.status(200).json({ message: "Contact updated successfully" });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Server error " });
  }
});

//Delete contact
router.delete("/:id", (req, res) => {
  const { id } = req.params;
  try {
    const checkContact = _db.prepare(`SELECT * FROM contacts WHERE id =?`);
    const existingContact = checkContact.get(id);
    if (!existingContact)
      return res.status(404).json({ message: "contact not found" });

    const deleteContact = _db.prepare(`DELETE FROM contacts WHERE id =?`);
    deleteContact.run(id);
    res.status(200).json({ message: "contact deleted successfully" });
  } catch (error) {
    console.log(error.message);
    res.status(500).json({ message: "Server error!" });
  }
});

export default router;
