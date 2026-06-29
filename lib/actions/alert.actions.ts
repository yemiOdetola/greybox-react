/**
 * Patient Alert Management Actions
 *
 * Uses json-server for backend data persistence
 * Collection: alerts
 * Port: 3001
 */

"use server";

import { apiClient } from "../api-client";

export const createAlert = async (alert: CreateAlertParams) => {
  try {
    const newAlert = await apiClient.createItem("alerts", {
      patientName: alert.patientName,
      alertType: alert.alertType,
      severity: alert.severity,
      status: "Open",
      description: alert.description,
      createdDate: new Date().toISOString(),
      $id: `alert_${Date.now()}`,
      $createdAt: new Date().toISOString(),
      $updatedAt: new Date().toISOString(),
    });

    return newAlert;
  } catch (error) {
    console.error("Error creating alert:", error);
    throw error;
  }
};

export const getAlerts = async () => {
  try {
    const alerts = await apiClient.getCollection("alerts");
    return alerts;
  } catch (error) {
    console.error("Error fetching alerts:", error);
    throw error;
  }
};

export const getAlertsByPatientName = async (patientName: string) => {
  try {
    const alerts = await apiClient.getCollection("alerts");
    return (alerts as any[]).filter((alert) =>
      alert.patientName.toLowerCase().includes(patientName.toLowerCase())
    );
  } catch (error) {
    console.error("Error fetching alerts by patient name:", error);
    throw error;
  }
};

export const getAlertsBySeverity = async (severity: AlertSeverity) => {
  try {
    const alerts = await apiClient.getCollection("alerts");
    return (alerts as any[]).filter((alert) => alert.severity === severity);
  } catch (error) {
    console.error("Error fetching alerts by severity:", error);
    throw error;
  }
};

export const getAlertsByStatus = async (status: AlertStatus) => {
  try {
    const alerts = await apiClient.getCollection("alerts");
    return (alerts as any[]).filter((alert) => alert.status === status);
  } catch (error) {
    console.error("Error fetching alerts by status:", error);
    throw error;
  }
};

export const updateAlertStatus = async (alert: UpdateAlertParams) => {
  try {
    const updatedAlert = await apiClient.updateItem("alerts", alert.alertId, {
      status: alert.status,
      $updatedAt: new Date().toISOString(),
    });

    return updatedAlert;
  } catch (error) {
    console.error("Error updating alert status:", error);
    throw error;
  }
};

export const deleteAlert = async (alertId: string) => {
  try {
    await apiClient.deleteItem("alerts", alertId);
    return { success: true };
  } catch (error) {
    console.error("Error deleting alert:", error);
    throw error;
  }
};
