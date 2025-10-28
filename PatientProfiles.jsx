// src/pages/PatientProfile.jsx
import React, { useEffect, useState } from "react";
import { Card, Form, Button, Container, Alert, Spinner, Image, Row, Col } from "react-bootstrap";
import { fetchProfile, updateProfile } from "../api";
import { useNavigate, useLocation } from "react-router-dom";
import { FaEdit, FaSave, FaArrowLeft } from "react-icons/fa";

export default function PatientProfile() {
  const navigate = useNavigate();
  const location = useLocation();
  const patientId = location.state?.patientId;
  const onUpdate = location.state?.onUpdate;

  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [profilePicFile, setProfilePicFile] = useState(null);

  useEffect(() => {
    if (!patientId) return;
    const loadProfile = async () => {
      try {
        const data = await fetchProfile({ userId: patientId, role: "patient" });
        setProfile(data);
      } catch (err) {
        console.error("Error fetching profile:", err);
        alert("Failed to load profile from server.");
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [patientId]);

  const calculateAge = (dob) => {
    if (!dob) return "";
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age;
  };

  const handleChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      const formData = new FormData();
      ["name", "email", "phone_number", "address", "city", "pincode", "state", "date_of_birth", "weight"].forEach(
        (field) => formData.append(field, profile[field] || "")
      );
      if (profilePicFile) formData.append("profile_pic", profilePicFile);

      await updateProfile({ userId: patientId, role: "patient", formData });
      setEditMode(false);
      setSuccessMsg("Profile updated successfully!");

      const updatedProfile = await fetchProfile({ userId: patientId, role: "patient" });
      setProfile(updatedProfile);
      if (onUpdate) onUpdate();
    } catch (error) {
      console.error("Update failed:", error);
      alert("Error saving profile.");
    } finally {
      setSaving(false);
      setTimeout(() => setSuccessMsg(""), 3000);
    }
  };

  if (loading)
    return (
      <div className="text-center mt-5">
        <Spinner animation="border" />
      </div>
    );

  return (
    <Container className="mt-5" style={{ maxWidth: "720px" }}>
      <Card className="shadow-lg border-0">
        <div
          style={{
            background: "linear-gradient(135deg, #6a11cb 0%, #2575fc 100%)",
            borderTopLeftRadius: "0.5rem",
            borderTopRightRadius: "0.5rem",
            padding: "1.5rem",
            color: "#fff",
            textAlign: "center",
          }}
        >
          <h3 className="mb-1">{profile?.name || "Patient Name"}</h3>
          <small className="text-light">{profile?.email}</small>
        </div>

        <Card.Body>
          {successMsg && <Alert variant="success" dismissible>{successMsg}</Alert>}

          <div className="text-center mb-4">
            <Image
              src={profile?.profile_pic_url || "/default-avatar.png"}
              roundedCircle
              width={130}
              height={130}
              style={{ border: "4px solid #2575fc" }}
            />
          </div>

          <Form>
            <Row className="mb-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Full Name</Form.Label>
                  <Form.Control
                    type="text"
                    name="name"
                    value={profile?.name || ""}
                    onChange={handleChange}
                    disabled={!editMode}
                    className={editMode ? "border-primary shadow-sm" : ""}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Phone Number</Form.Label>
                  <Form.Control
                    type="text"
                    name="phone_number"
                    value={profile?.phone_number || ""}
                    onChange={handleChange}
                    disabled={!editMode}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row className="mb-3">
              <Col md={4}>
                <Form.Group>
                  <Form.Label>Date of Birth</Form.Label>
                  <Form.Control
                    type="date"
                    name="date_of_birth"
                    value={profile?.date_of_birth || ""}
                    onChange={handleChange}
                    disabled={!editMode}
                  />
                </Form.Group>
              </Col>
              <Col md={2}>
                <Form.Group>
                  <Form.Label>Age</Form.Label>
                  <Form.Control type="number" value={calculateAge(profile?.date_of_birth)} disabled />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Weight (kg)</Form.Label>
                  <Form.Control
                    type="number"
                    name="weight"
                    value={profile?.weight || ""}
                    onChange={handleChange}
                    disabled={!editMode}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row className="mb-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Address</Form.Label>
                  <Form.Control
                    type="text"
                    name="address"
                    value={profile?.address || ""}
                    onChange={handleChange}
                    disabled={!editMode}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label>City</Form.Label>
                  <Form.Control
                    type="text"
                    name="city"
                    value={profile?.city || ""}
                    onChange={handleChange}
                    disabled={!editMode}
                  />
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group>
                  <Form.Label>Pincode</Form.Label>
                  <Form.Control
                    type="text"
                    name="pincode"
                    value={profile?.pincode || ""}
                    onChange={handleChange}
                    disabled={!editMode}
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row className="mb-4">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>State</Form.Label>
                  <Form.Control
                    type="text"
                    name="state"
                    value={profile?.state || ""}
                    onChange={handleChange}
                    disabled={!editMode}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                {editMode && (
                  <Form.Group>
                    <Form.Label>Profile Picture</Form.Label>
                    <Form.Control type="file" onChange={(e) => setProfilePicFile(e.target.files[0])} />
                  </Form.Group>
                )}
              </Col>
            </Row>

            <div className="d-flex justify-content-between">
              <Button variant="outline-secondary" onClick={() => navigate(-1)}>
                <FaArrowLeft className="me-1" /> Back
              </Button>
              {editMode ? (
                <Button variant="success" onClick={handleSave} disabled={saving}>
                  <FaSave className="me-1" /> {saving ? "Saving..." : "Save Changes"}
                </Button>
              ) : (
                <Button variant="primary" onClick={() => setEditMode(true)}>
                  <FaEdit className="me-1" /> Edit Profile
                </Button>
              )}
            </div>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
}
