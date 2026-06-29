/* eslint-disable no-unused-vars */

declare type SearchParamProps = {
  params: { [key: string]: string };
  searchParams: { [key: string]: string | string[] | undefined };
};

declare type Gender = "Male" | "Female" | "Other";
declare type Status = "pending" | "scheduled" | "cancelled";

declare interface CreateUserParams {
  name: string;
  email: string;
  phone: string;
}
declare interface User extends CreateUserParams {
  $id: string;
}

declare interface RegisterUserParams extends CreateUserParams {
  userId: string;
  birthDate: Date;
  gender: Gender;
  address: string;
  occupation: string;
  emergencyContactName: string;
  emergencyContactNumber: string;
  primaryPhysician: string;
  insuranceProvider: string;
  insurancePolicyNumber: string;
  allergies: string | undefined;
  currentMedication: string | undefined;
  familyMedicalHistory: string | undefined;
  pastMedicalHistory: string | undefined;
  identificationType: string | undefined;
  identificationNumber: string | undefined;
  identificationDocument: FormData | undefined;
  privacyConsent: boolean;
}

declare type CreateAppointmentParams = {
  userId: string;
  patient: string;
  primaryPhysician: string;
  reason: string;
  schedule: Date;
  status: Status;
  note: string | undefined;
};

declare type UpdateAppointmentParams = {
  appointmentId: string;
  userId: string;
  timeZone: string;
  appointment: Appointment;
  type: string;
};

declare type AlertSeverity = "Low" | "Medium" | "High";
declare type AlertStatus = "Open" | "In Progress" | "Resolved";
declare type AlertType = "Appointment" | "Lab Result" | "Medication" | "Follow-up" | "Other";

declare type CreateAlertParams = {
  patientName: string;
  alertType: AlertType;
  severity: AlertSeverity;
  description: string;
};

declare type UpdateAlertParams = {
  alertId: string;
  status: AlertStatus;
};

declare interface Alert {
  $id: string;
  patientName: string;
  alertType: AlertType;
  severity: AlertSeverity;
  status: AlertStatus;
  description: string;
  createdDate: string;
  $createdAt: string;
}
