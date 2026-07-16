import { useEffect, useState } from "react";
import { Row, Col, Form, Button, Table, Alert } from "react-bootstrap";
import axios from "axios";
import { useNavigate } from "react-router-dom";

function HomePage() {
  const API = "http://localhost:9999";
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [projects, setProjects] = useState([]);
  const [workons, setWorkons] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedDepartments, setSelectedDepartments] = useState([]);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    employee();
  }, []);

  const employee = async () => {
      try {
        const [depRes, empRes, projectRes, workonRes] = await Promise.all([
          axios.get(`${API}/departments`),
          axios.get(`${API}/employees`),
          axios.get(`${API}/projects`),
          axios.get(`${API}/workons`),
        ]);
        setDepartments(depRes.data);
        setProjects(projectRes.data);
        setWorkons(workonRes.data);

        const sortedEmployees = empRes.data.sort((a, b) => b.empSalary - a.empSalary);
        setEmployees(sortedEmployees);

      } catch (fetchError) {
        setError("Failed to load employee data");
      }
    };
    
  const handleCheckboxChange = (depId) => {
    setSelectedDepartments((prev) =>
      prev.includes(depId) ? prev.filter((id) => id !== depId) : [...prev, depId]
    );
  };

  const handleDelete = async (id, empName) => {
    const confirmed = window.confirm(`Delete employee ${empName}?`);
    if (!confirmed) return;
    try {
      await axios.delete(`${API}/employees/${id}`);
      setEmployees((prev) => prev.filter((employee) => employee.id !== id));
    } catch {
      window.alert("Delete failed. Please try again.");
    }
  };

  const filteredEmployees = employees.filter((employee) => {
    const fullName = `${employee.empName.firstName} ${employee.empName.lastName}`.toLowerCase();
    const matchSearch = search.trim().toLowerCase() === "" || fullName.includes(search.trim().toLowerCase());
    const departmentMatch =
      selectedDepartments.length === 0 || selectedDepartments.includes(String(employee.depId));

    return matchSearch && departmentMatch;
  });

  const getDepartmentName = (depId) => {
    const department = departments.find((dep) => String(dep.id) === String(depId));
    return department?.depName || "Unknown";
  };

  const getProject = (empId) => {
    const employeeWorkons = workons.filter((workon) => String(workon.empId) === String(empId));
    if (employeeWorkons.length === 0) return "chưa tham gia";

    const projectEntries = employeeWorkons
      .map((workon) => {
        const project = projects.find((proj) => String(proj.id) === String(workon.proId));
        const projectName = project ? project.proName : "Unknown project";
        return `${projectName} (${workon.workHours || 0} giờ)`;
      });

    return projectEntries.join(", ");
  };

  return (
    <>
      <Row className="mb-4">
        <Col>
          <h2 className="text-center">EMPLOYEE MANAGEMENT SYSTEM</h2>
        </Col>
      </Row>

      {error && (
        <Row className="mb-3">
          <Col>
            <Alert variant="danger">{error}</Alert>
          </Col>
        </Row>
      )}

      <Row>
        <Col md={2}>
          <h5>Departments</h5>
          {departments.map((department) => (
            <Form.Check
              key={department.id}
              type="checkbox"
              id={`dep-${department.id}`}
              label={department.depName}
              checked={selectedDepartments.includes(String(department.id))}
              onChange={() => handleCheckboxChange(String(department.id))}
            />
          ))}
        </Col>

        <Col md={10}>
          <div className="d-flex align-items-center gap-2 mb-3">
            <Form.Control
              type="text"
              placeholder="Tìm kiếm nhân viên theo họ tên"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Button variant="primary" onClick={() => navigate("/employee/create")}>Create Employee</Button>
          </div>

          <Table striped bordered hover responsive>
            <thead>
              <tr>
                <th>ID</th>
                <th>Full Name</th>
                <th>Salary</th>
                <th>Gender</th>
                <th>Department</th>
                <th>Dependents</th>
                <th>Projects (Total Hours)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map((employee) => (
                <tr key={employee.id}>
                  <td>{employee.id}</td>
                  <td>{`${employee.empName.lastName} ${employee.empName.firstName}`}</td>
                  <td>{employee.empSalary.toLocaleString()}</td>
                  <td>{employee.empGender}</td>
                  <td>{getDepartmentName(employee.depId)}</td>
                  <td>{employee.dependents ? employee.dependents.length : 0}</td>
                  <td>{getProject(employee.id)}</td>
                  <td>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(employee.id, `${employee.empName.firstName} ${employee.empName.lastName}`)}
                    >
                      Delete
                    </Button>
                  </td>
                </tr>
              ))}
              {filteredEmployees.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center py-4">
                    No employees match the current search or filter.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Col>
      </Row>
    </>
  );
}

export default HomePage;
