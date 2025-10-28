import React, { useState, useEffect } from "react";
import { Form, Button, Alert, Spinner } from "react-bootstrap";

function Profile({ darkMode }) {
  // Initial mock profile data (replace with actual API call)
  const [profile, setProfile] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dob: "",
    gender: "",
    address: "",
    city: "",
    state: "",
    zip: "",
    photo: null, // File object or URL string
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [photoPreview, setPhotoPreview] = useState(null);

  useEffect(() => {
    // Simulate API fetch of user profile data
    setTimeout(() => {
      setProfile({
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@example.com",
        phone: "123-456-7890",
        dob: "1990-05-15",
        gender: "Male",
        address: "123 Main St",
        city: "Anytown",
        state: "NY",
        zip: "12345",
        photo: null,
      });
      setLoading(false);
    }, 1000);
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "photo") {
      const file = files[0];
      setProfile((prev) => ({ ...prev, photo: file }));
      setPhotoPreview(URL.createObjectURL(file));
    } else {
      setProfile((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Simple validation example
  const validate = () => {
    if (!profile.firstName.trim() || !profile.lastName.trim()) {
      setErrorMsg("First and last name are required.");
      return false;
    }
    if (!profile.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) {
      setErrorMsg("Valid email is required.");
      return false;
    }
    if (profile.phone && !profile.phone.match(/^[\d\-\s]+$/)) {
      setErrorMsg("Phone number is invalid.");
      return false;
    }
    setErrorMsg("");
    return true;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");

    // Simulate API save call
    setTimeout(() => {
      setSaving(false);
      setSuccessMsg("Profile updated successfully!");
    }, 1500);
  };

  const formClass = darkMode ? "bg-secondary text-light p-4 rounded shadow" : "p-4 rounded shadow bg-light";

  return (
    <div className={`container my-4 ${darkMode ? "text-light" : "text-dark"}`}>
      <h2 className="mb-4">My Profile</h2>
      {loading ? (
        <div className="d-flex justify-content-center py-5">
          <Spinner animation="border" variant={darkMode ? "light" : "primary"} />
        </div>
      ) : (
        <Form className={formClass} onSubmit={handleSubmit} noValidate>
          {errorMsg && <Alert variant="danger">{errorMsg}</Alert>}
          {successMsg && <Alert variant="success">{successMsg}</Alert>}

          <Form.Group className="mb-3" controlId="photo">
            <Form.Label>Profile Picture</Form.Label>
            <div className="mb-3">
              {photoPreview ? (
                <img
                  src={photoPreview}
                  alt="Profile Preview"
                  style={{ width: "120px", height: "120px", objectFit: "cover", borderRadius: "50%" }}
                />
              ) : (
                <div
                  style={{
                    width: "120px",
                    height: "120px",
                    borderRadius: "50%",
                    backgroundColor: darkMode ? "#444" : "#eee",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: darkMode ? "#ccc" : "#666",
                    fontSize: "1.5rem",
                    userSelect: "none",
                  }}
                >
                  No Photo
                </div>
              )}
            </div>
            <Form.Control type="file" name="photo" accept="image/*" onChange={handleChange} />
          </Form.Group>

          <div className="row">
            <Form.Group className="mb-3 col-md-6" controlId="firstName">
              <Form.Label>First Name *</Form.Label>
              <Form.Control
                type="text"
                name="firstName"
                value={profile.firstName}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Form.Group className="mb-3 col-md-6" controlId="lastName">
              <Form.Label>Last Name *</Form.Label>
              <Form.Control
                type="text"
                name="lastName"
                value={profile.lastName}
                onChange={handleChange}
                required
              />
            </Form.Group>
          </div>

          <Form.Group className="mb-3" controlId="email">
            <Form.Label>Email *</Form.Label>
            <Form.Control
              type="email"
              name="email"
              value={profile.email}
              onChange={handleChange}
              required
            />
          </Form.Group>

          <Form.Group className="mb-3" controlId="phone">
            <Form.Label>Phone</Form.Label>
            <Form.Control
              type="tel"
              name="phone"
              value={profile.phone}
              onChange={handleChange}
              placeholder="e.g. 123-456-7890"
            />
          </Form.Group>

          <div className="row">
            <Form.Group className="mb-3 col-md-4" controlId="dob">
              <Form.Label>Date of Birth</Form.Label>
              <Form.Control
                type="date"
                name="dob"
                value={profile.dob}
                onChange={handleChange}
                max={new Date().toISOString().split("T")[0]}
              />
            </Form.Group>

            <Form.Group className="mb-3 col-md-4" controlId="gender">
              <Form.Label>Gender</Form.Label>
              <Form.Select name="gender" value={profile.gender} onChange={handleChange}>
                <option value="">Select</option>
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
                <option>Prefer not to say</option>
              </Form.Select>
            </Form.Group>
          </div>

          <Form.Group className="mb-3" controlId="address">
            <Form.Label>Address</Form.Label>
            <Form.Control
              type="text"
              name="address"
              value={profile.address}
              onChange={handleChange}
              placeholder="Street address"
            />
          </Form.Group>

          <div className="row">
            <Form.Group className="mb-3 col-md-4" controlId="city">
              <Form.Label>City</Form.Label>
              <Form.Control type="text" name="city" value={profile.city} onChange={handleChange} />
            </Form.Group>

            <Form.Group className="mb-3 col-md-4" controlId="state">
              <Form.Label>State</Form.Label>
              <Form.Control type="text" name="state" value={profile.state} onChange={handleChange} />
            </Form.Group>

            <Form.Group className="mb-3 col-md-4" controlId="zip">
              <Form.Label>Zip Code</Form.Label>
              <Form.Control type="text" name="zip" value={profile.zip} onChange={handleChange} />
            </Form.Group>
          </div>

          <div className="d-flex justify-content-end gap-2">
            <Button variant="secondary" type="button" onClick={() => window.location.reload()}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </Form>
      )}
    </div>
  );
}

export default Profile;
