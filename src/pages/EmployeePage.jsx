import { useEffect, useState } from "react";
import { Form, Button, Row, Col, Alert } from "react-bootstrap";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function EmployeePage() {
  const API = "http://localhost:9999";
  const [departments, setDepartments] = useState([]);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [salary, setSalary] = useState("");
  const [gender, setGender] = useState("Male");
  const [birthdate, setBirthdate] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        const response = await axios.get(`${API}/departments`);
        setDepartments(response.data);
      } catch {
        setSubmitError("Unable to load departments");
      }
    };
    fetchDepartments();
  }, []);

  const validate = () => {
    const newErrors = {};

    if (!firstName.trim()) newErrors.firstName = "First Name is required";
    if (!lastName.trim()) newErrors.lastName = "Last Name is required";
    if (!salary || Number(salary) <= 0) newErrors.salary = "Salary must be a positive number";
    if (!departmentId) newErrors.departmentId = "Department selection is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");

    if (!validate()) return;

    const newEmployee = {
      empName: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      },
      empSalary: Number(salary),
      empGender: gender,
      empBirthdate: birthdate || null,
      depId: Number(departmentId),
      supervisorId: null,
      dependents: [],
    };

    try {
      await axios.post(`${API}/employees`, newEmployee);
      navigate("/");
    } catch {
      setSubmitError("Failed to create employee");
    }
  };

  return (
    <Row className="justify-content-center">
      <Col md={6}>
        <h2 className="text-center mb-4">Create New Employee</h2>

        {submitError && <Alert variant="danger">{submitError}</Alert>}

        <Form onSubmit={handleSubmit}>
          <Form.Group className="mb-3" controlId="lastName">
            <Form.Label>Last Name (Họ) </Form.Label>
            <Form.Control
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              isInvalid={!!errors.lastName}
            />
            <Form.Control.Feedback type="invalid">{errors.lastName}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="firstName">
            <Form.Label>First Name (Tên) </Form.Label>
            <Form.Control
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              isInvalid={!!errors.firstName}
            />
            <Form.Control.Feedback type="invalid">{errors.firstName}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="salary">
            <Form.Label>Salary (Mức Lương)</Form.Label>
            <Form.Control
              type="number"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              isInvalid={!!errors.salary}
              min="1"
            />
            <Form.Control.Feedback type="invalid">{errors.salary}</Form.Control.Feedback>
          </Form.Group>

          <Form.Group className="mb-3" controlId="gender">
            <Form.Label>Gender (Giới Tính)</Form.Label>
            <Form.Select value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3" controlId="birthdate">
            <Form.Label>Birthday (Ngày sinh)</Form.Label>
            <Form.Control
              type="date"
              value={birthdate}
              onChange={(e) => setBirthdate(e.target.value)}
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="department">
            <Form.Label>Department(Phòng Ban)</Form.Label>
            <Form.Select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              isInvalid={!!errors.departmentId}
            >
              <option value="">Select Department</option>
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.depName}
                </option>
              ))}
            </Form.Select>
            <Form.Control.Feedback type="invalid">{errors.departmentId}</Form.Control.Feedback>
          </Form.Group>

          <div className="d-flex justify-content-between">
            <Button variant="secondary" onClick={() => navigate("/")}>Cancel</Button>
            <Button variant="primary" type="submit">Save Employee</Button>
          </div>
        </Form>
      </Col>
    </Row>
  );
}

export default EmployeePage;
