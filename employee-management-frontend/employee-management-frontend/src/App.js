import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import './App.css';

const API_URL = "http://localhost:8081/api/employees";

function App() {
  return (
    <Router>
      <div className="app-container">
        <h1 className="app-title"> Employee Management System</h1>
        <Routes>
          <Route path="/" element={<EmployeeList />} />
          <Route path="/add" element={<EmployeeForm />} />
          <Route path="/edit/:id" element={<EmployeeForm />} />
          <Route path="/view/:id" element={<EmployeeDetail />} />
        </Routes>
      </div>
    </Router>
  );
}

function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await axios.get(API_URL);
      setEmployees(response.data);
    } catch (error) {
      alert("❌ Failed to fetch employees, check backend connection.");
    }
  };

  const deleteEmployee = async (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      await axios.delete(`${API_URL}/${id}`);
      fetchEmployees();
    }
  };

  return (
    <div className="employee-container">
      <div className="employee-header">
        <h2>👥 Employee List</h2>
        <button onClick={() => navigate('/add')} className="btn-add">+ Add Employee</button>
      </div>
      <table className="employee-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Designation</th>
            <th>Salary</th>
            <th>Department</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map(emp => (
            <tr key={emp.id}>
              <td>{emp.id}</td>
              <td>{emp.name}</td>
              <td>{emp.designation}</td>
              <td>₹ {emp.salary}</td>
              <td>{emp.department}</td>
              <td>
                <button onClick={() => 
                  {console.log("Navigating to view:", emp.id);navigate(`/view/${emp.id}`)}} className="btn-view">View</button>
                <button onClick={() => navigate(`/edit/${emp.id}`)} className="btn-edit">Edit</button>
                <button onClick={() => deleteEmployee(emp.id)} className="btn-delete">Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function EmployeeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState({ name: '', designation: '', salary: '', department: '' });

  useEffect(() => {
  if (id) {
    axios.get(`${API_URL}/${id}`)
      .then(res => setEmployee(res.data))
      .catch(() => {
        alert("⚠️ Failed to fetch employee. Please check if the ID is valid.");
        navigate("/");
      });
  }
}, [id]);


const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    if (id && employee.name) {
      await axios.put(`${API_URL}/${id}`, employee);
      alert("✅ Employee updated successfully!");
    } else {
      await axios.post(API_URL, employee);
      alert("✅ Employee added successfully!");
    }
    navigate('/');
  } catch (error) {
    alert("❌ Failed to save employee data.");
    console.error(error);
  }
};

  

  return (
    <div className="form-container">
      <h2>{id ? "Edit" : "Add"} Employee</h2>
      <form onSubmit={handleSubmit}>
        <input value={employee.name} onChange={(e) => setEmployee({ ...employee, name: e.target.value })} placeholder="Name" required />
        <input value={employee.designation} onChange={(e) => setEmployee({ ...employee, designation: e.target.value })} placeholder="Designation" required />
        <input type="number" value={employee.salary} onChange={(e) => setEmployee({ ...employee, salary: e.target.value })} placeholder="Salary" required />
        <input value={employee.department} onChange={(e) => setEmployee({ ...employee, department: e.target.value })} placeholder="Department" required />
        <button type="submit">{id ? 'Update' : 'Create'} Employee</button>
      </form>
    </div>
  );
}

function EmployeeDetail() {
  const { id } = useParams();
  const [employee, setEmployee] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/${id}`).then(res => setEmployee(res.data));
  }, [id]);

  if (!employee) return <div className="loading">Loading employee details...</div>;

  return (
    <div className="detail-container">
      <h2>👤 Employee Details</h2>
      <p><strong>ID:</strong> {employee.id}</p>
      <p><strong>Name:</strong> {employee.name}</p>
      <p><strong>Designation:</strong> {employee.designation}</p>
      <p><strong>Salary:</strong> ₹ {employee.salary}</p>
      <p><strong>Department:</strong> {employee.department}</p>
      <button onClick={() => window.history.back()}>⬅️ Back</button>
    </div>
  );
}

export default App;
