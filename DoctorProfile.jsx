// src/pages/DoctorProfile.jsx
import React, { useEffect, useState } from "react";
import { Card, Form, Button, Container, Alert, Spinner, Tabs, Tab, Row, Col, Image, Modal } from "react-bootstrap";
import { fetchProfile, updateProfile } from "../api";
import { useNavigate } from "react-router-dom";

export default function DoctorProfile() {
  const navigate = useNavigate();
  const [auth] = useState(() => JSON.parse(localStorage.getItem("user")));
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [profilePicFile, setProfilePicFile] = useState(null);
  const [signatureFile, setSignatureFile] = useState(null);
  
  // Modal state for image previews
  const [modalImage, setModalImage] = useState(null);

  useEffect(() => {
    if (!auth) return;
    const loadProfile = async () => {
      try {
        const data = await fetchProfile({ userId: auth.id, role: "doctor" });
        setProfile(data);
      } catch (err) {
        console.error(err);
        alert("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [auth]);

  const handleChange = (e) => setProfile({ ...profile, [e.target.name]: e.target.value });

  const handleSave = async () => {
    if (!profile) return;
    setSaving(true);
    try {
      const formData = new FormData();
      ["name","specialization","weight","phone_number","address","city","pincode","state","date_of_birth"].forEach(f => formData.append(f, profile[f] || ""));
      if (profilePicFile) formData.append("profile_pic", profilePicFile);
      if (signatureFile) formData.append("signature", signatureFile);

      await updateProfile({ userId: auth.id, role: "doctor", formData });
      setEditMode(false);
      setSuccessMsg("Profile updated successfully!");
      const updatedProfile = await fetchProfile({ userId: auth.id, role: "doctor" });
      setProfile(updatedProfile);
    } catch (err) {
      console.error(err);
      alert("Failed to update profile.");
    } finally {
      setSaving(false);
      setTimeout(() => setSuccessMsg(""), 3000);
    }
  };

  if (loading) return (
    <div className="text-center mt-5"><Spinner animation="border" /></div>
  );

  return (
    <Container className="mt-5">
      <Card className="shadow-lg border-0">
        <Card.Header className="bg-success text-white text-center py-3">
          <h3>Doctor Profile</h3>
        </Card.Header>
        <Card.Body>
          {successMsg && <Alert variant="success">{successMsg}</Alert>}

          {/* Profile Image Section */}
          <div className="text-center mb-4">
            {profile?.profile_pic_url && (
              <Image 
                src={profile.profile_pic_url} 
                roundedCircle 
                width={120} 
                height={120} 
                className="mb-3 border border-2 border-secondary cursor-pointer"
                onClick={() => setModalImage(profile.profile_pic_url)}
              />
            )}
            {profile?.signature_url && (
              <div>
                <strong>Digital Signature</strong>
                <br />
                <Image 
                  src={profile.signature_url} 
                  width={180} 
                  className="mt-2 border border-1 border-secondary p-1 cursor-pointer"
                  onClick={() => setModalImage(profile.signature_url)}
                />
              </div>
            )}
          </div>

          {/* Tabs for structured sections */}
          <Tabs defaultActiveKey="personal" className="mb-3">
            {/* Personal Info Tab */}
            <Tab eventKey="personal" title="Personal Info">
              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Full Name</Form.Label>
                    <Form.Control type="text" name="name" value={profile?.name || ""} onChange={handleChange} disabled={!editMode} placeholder="Enter full name" />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Email</Form.Label>
                    <Form.Control type="email" value={profile?.email || ""} disabled />
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Weight (kg)</Form.Label>
                    <Form.Control type="number" name="weight" value={profile?.weight || ""} onChange={handleChange} disabled={!editMode} placeholder="Enter weight in kg" />
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label>Date of Birth</Form.Label>
                    <Form.Control type="date" name="date_of_birth" value={profile?.date_of_birth || ""} onChange={handleChange} disabled={!editMode} />
                  </Form.Group>
                </Col>
              </Row>
            </Tab>

            {/* Contact Info Tab */}
            <Tab eventKey="contact" title="Contact Info">
              <Row className="mb-3">
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Phone Number</Form.Label>
                    <Form.Control type="text" name="phone_number" value={profile?.phone_number || ""} onChange={handleChange} disabled={!editMode} placeholder="Enter phone number" />
                  </Form.Group>
                </Col>
                <Col md={8}>
                  <Form.Group>
                    <Form.Label>Address</Form.Label>
                    <Form.Control type="text" name="address" value={profile?.address || ""} onChange={handleChange} disabled={!editMode} placeholder="Enter address" />
                  </Form.Group>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>City</Form.Label>
                    <Form.Control type="text" name="city" value={profile?.city || ""} onChange={handleChange} disabled={!editMode} placeholder="Enter city" />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>Pincode</Form.Label>
                    <Form.Control type="text" name="pincode" value={profile?.pincode || ""} onChange={handleChange} disabled={!editMode} placeholder="Enter pincode" />
                  </Form.Group>
                </Col>
                <Col md={4}>
                  <Form.Group>
                    <Form.Label>State</Form.Label>
                    <Form.Control type="text" name="state" value={profile?.state || ""} onChange={handleChange} disabled={!editMode} placeholder="Enter state" />
                  </Form.Group>
                </Col>
              </Row>
            </Tab>

            {/* Professional Info Tab */}
            <Tab eventKey="professional" title="Professional Info">
              <Row className="mb-3">
                <Col md={12}>
                  <Form.Group>
                    <Form.Label>Specialization</Form.Label>
                    <Form.Control type="text" name="specialization" value={profile?.specialization || ""} onChange={handleChange} disabled={!editMode} placeholder="Enter specialization" />
                  </Form.Group>
                </Col>
              </Row>

              {editMode && (
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Update Profile Picture</Form.Label>
                      <Form.Control type="file" onChange={(e) => setProfilePicFile(e.target.files[0])} />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Update Signature</Form.Label>
                      <Form.Control type="file" onChange={(e) => setSignatureFile(e.target.files[0])} />
                    </Form.Group>
                  </Col>
                </Row>
              )}
            </Tab>
          </Tabs>

          {/* Action Buttons */}
          <div className="d-flex justify-content-end mt-3">
            <Button variant="secondary" className="me-2" onClick={() => navigate(-1)}>Back</Button>
            {editMode ? (
              <Button variant="success" onClick={handleSave} disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
            ) : (
              <Button variant="primary" onClick={() => setEditMode(true)}>Edit Profile</Button>
            )}
          </div>

          {/* Modal for image preview */}
          <Modal show={!!modalImage} onHide={() => setModalImage(null)} centered size="lg">
            <Modal.Body className="text-center">
              <Image src={modalImage} fluid />
            </Modal.Body>
          </Modal>
        </Card.Body>
      </Card>
    </Container>
  );
}
