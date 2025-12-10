import React, { useState } from "react";
import axios from "axios";

const AddDriver = () => {
  const [driver, setDriver] = useState({ name: "", license_number: "", contact: "" });
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setDriver({ ...driver, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost/transport_system_backend/drivers/addDriver.php", driver);
      setMessage(res.data.message);
    } catch (err) {
      setMessage("Error adding driver");
    }
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-3">Add New Driver</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input
          type="text"
          name="name"
          placeholder="Driver Name"
          value={driver.name}
          onChange={handleChange}
          className="border p-2 w-full rounded"
          required
        />
        <input
          type="text"
          name="license_number"
          placeholder="License Number"
          value={driver.license_number}
          onChange={handleChange}
          className="border p-2 w-full rounded"
          required
        />
        <input
          type="text"
          name="contact"
          placeholder="Contact Number"
          value={driver.contact}
          onChange={handleChange}
          className="border p-2 w-full rounded"
          required
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Add Driver
        </button>
      </form>

      {message && <p className="mt-3 text-green-600">{message}</p>}
    </div>
  );
};

export default AddDriver;
