import { useEffect, useState } from "react";
import { HospitalContext } from "./useHospital";
import {
  INITIAL_DOCTORS,
  INITIAL_LAB_TESTS,
  INITIAL_MEDICINES,
  INITIAL_NURSES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PATIENTS,
  INITIAL_PHARMACY_ORDERS,
  INITIAL_RECEPTION,
  INITIAL_SETTINGS,
  getMedicineStockStatus,
} from "../data/hospitalData";

const DATA_STORAGE_KEY = "medicare_hospital_data_v1";

function createInitialStore() {
  return {
    doctors: INITIAL_DOCTORS,
    labTests: INITIAL_LAB_TESTS,
    medicines: INITIAL_MEDICINES,
    pharmacyOrders: INITIAL_PHARMACY_ORDERS,
    receptions: INITIAL_RECEPTION,
    patients: INITIAL_PATIENTS,
    nurses: INITIAL_NURSES,
    notifications: INITIAL_NOTIFICATIONS,
    settings: INITIAL_SETTINGS,
  };
}

function loadStore() {
  try {
    const raw = localStorage.getItem(DATA_STORAGE_KEY);
    if (!raw) return createInitialStore();
    const parsed = JSON.parse(raw);
    const defaults = createInitialStore();
    return {
      doctors: Array.isArray(parsed.doctors) ? parsed.doctors : defaults.doctors,
      labTests: Array.isArray(parsed.labTests) ? parsed.labTests : defaults.labTests,
      medicines: Array.isArray(parsed.medicines) ? parsed.medicines : defaults.medicines,
      pharmacyOrders: Array.isArray(parsed.pharmacyOrders)
        ? parsed.pharmacyOrders
        : defaults.pharmacyOrders,
      receptions: Array.isArray(parsed.receptions) ? parsed.receptions : defaults.receptions,
      patients: Array.isArray(parsed.patients) ? parsed.patients : defaults.patients,
      nurses: Array.isArray(parsed.nurses) ? parsed.nurses : defaults.nurses,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : defaults.notifications,
      settings: parsed.settings ? { ...defaults.settings, ...parsed.settings } : defaults.settings,
    };
  } catch {
    return createInitialStore();
  }
}

export function HospitalProvider({ children }) {
  const [store, setStore] = useState(loadStore);

  useEffect(() => {
    try {
      localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [store]);

  const pushNotification = (notif) => {
    setStore((prev) => {
      if (!prev.settings.notificationsEnabled) return prev;
      const item = {
        id: `NOTIF-${Date.now()}`,
        time: "Just now",
        read: false,
        severity: "info",
        ...notif,
      };
      return {
        ...prev,
        notifications: [item, ...prev.notifications],
      };
    });
  };

  // --- Doctors CRUD ---
  const addDoctor = (doctor) => {
    const id = `DOC-${100 + store.doctors.length + Math.floor(Math.random() * 90 + 10)}`;
    const initials = doctor.name
      .replace(/^Dr\.\s*/i, "")
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("");
    const newDoctor = {
      ...doctor,
      id,
      initials: initials || "DR",
      avatarColor: "#0f766e",
    };
    setStore((prev) => ({
      ...prev,
      doctors: [newDoctor, ...prev.doctors],
    }));
    pushNotification({
      title: "New Doctor Onboarded",
      message: `${newDoctor.name} (${newDoctor.department}) added to the medical staff.`,
      department: "Doctors",
      severity: "success",
    });
    return newDoctor;
  };

  const updateDoctor = (id, updates) => {
    setStore((prev) => ({
      ...prev,
      doctors: prev.doctors.map((d) => (d.id === id ? { ...d, ...updates } : d)),
    }));
  };

  // --- Lab Tests CRUD ---
  const addLabTest = (test) => {
    const id = `LAB-${400 + store.labTests.length + Math.floor(Math.random() * 90 + 10)}`;
    const newTest = { ...test, id };
    setStore((prev) => ({
      ...prev,
      labTests: [newTest, ...prev.labTests],
    }));
    pushNotification({
      title: "New Laboratory Test Ordered",
      message: `${newTest.testName} (${id}) ordered for ${newTest.patientName}.`,
      department: "Laboratory",
      severity: newTest.priority === "Urgent" ? "warning" : "info",
    });
    return newTest;
  };

  const updateLabTest = (id, updates) => {
    setStore((prev) => ({
      ...prev,
      labTests: prev.labTests.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));
  };

  // --- Pharmacy CRUD ---
  const addMedicine = (medicine) => {
    const id = `MED-${200 + store.medicines.length + Math.floor(Math.random() * 90 + 10)}`;
    const newMed = {
      ...medicine,
      id,
      quantity: Number(medicine.quantity) || 0,
      reorderLevel: Number(medicine.reorderLevel) || store.settings.lowStockThreshold || 50,
    };
    setStore((prev) => ({
      ...prev,
      medicines: [newMed, ...prev.medicines],
    }));
    return newMed;
  };

  const updateMedicine = (id, updates) => {
    setStore((prev) => ({
      ...prev,
      medicines: prev.medicines.map((m) =>
        m.id === id
          ? {
              ...m,
              ...updates,
              quantity:
                updates.quantity !== undefined ? Math.max(0, Number(updates.quantity)) : m.quantity,
            }
          : m
      ),
    }));
  };

  const updatePharmacyOrderStatus = (id, status) => {
    setStore((prev) => ({
      ...prev,
      pharmacyOrders: prev.pharmacyOrders.map((o) => (o.id === id ? { ...o, status } : o)),
    }));
  };

  // --- Reception CRUD ---
  const addReception = (entry) => {
    const id = `REG-${300 + store.receptions.length + Math.floor(Math.random() * 90 + 10)}`;
    const newEntry = {
      ...entry,
      id,
      date: entry.date || new Date().toISOString().slice(0, 10),
    };
    setStore((prev) => ({
      ...prev,
      receptions: [newEntry, ...prev.receptions],
    }));
    return newEntry;
  };

  const updateReception = (id, updates) => {
    setStore((prev) => ({
      ...prev,
      receptions: prev.receptions.map((r) => (r.id === id ? { ...r, ...updates } : r)),
    }));
  };

  // --- Patients CRUD ---
  const addPatient = (patient) => {
    const id = `PAT-${500 + store.patients.length + Math.floor(Math.random() * 90 + 10)}`;
    const newPatient = {
      ...patient,
      id,
      age: Number(patient.age) || 0,
      admittedDate: patient.admittedDate || new Date().toISOString().slice(0, 10),
    };
    setStore((prev) => ({
      ...prev,
      patients: [newPatient, ...prev.patients],
    }));
    pushNotification({
      title: "Patient Registered",
      message: `${newPatient.name} (${id}) registered in ${newPatient.department}.`,
      department: "Patients",
      severity: "info",
    });
    return newPatient;
  };

  const updatePatient = (id, updates) => {
    setStore((prev) => ({
      ...prev,
      patients: prev.patients.map((p) => (p.id === id ? { ...p, ...updates } : p)),
    }));
  };

  // --- Nurses CRUD ---
  const addNurse = (nurse) => {
    const id = `NUR-${600 + store.nurses.length + Math.floor(Math.random() * 90 + 10)}`;
    const newNurse = {
      ...nurse,
      id,
      assigned: Boolean(nurse.assignedWard && nurse.assignedWard !== "Unassigned Float"),
    };
    setStore((prev) => ({
      ...prev,
      nurses: [newNurse, ...prev.nurses],
    }));
    return newNurse;
  };

  const updateNurse = (id, updates) => {
    setStore((prev) => ({
      ...prev,
      nurses: prev.nurses.map((n) => {
        if (n.id !== id) return n;
        const merged = { ...n, ...updates };
        if (updates.assignedWard !== undefined && updates.assigned === undefined) {
          merged.assigned = Boolean(
            updates.assignedWard && updates.assignedWard !== "Unassigned Float"
          );
        }
        return merged;
      }),
    }));
  };

  // --- Notifications ---
  const markNotificationRead = (id) => {
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const markAllNotificationsRead = () => {
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const clearReadNotifications = () => {
    setStore((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => !n.read),
    }));
  };

  // --- Settings & Reset ---
  const updateSettings = (updates) => {
    setStore((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...updates },
    }));
  };

  const resetHospitalData = () => {
    const fresh = createInitialStore();
    setStore(fresh);
    localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(fresh));
  };

  // Derived aggregate metrics for Dashboard & Reports
  const admittedPatientsCount = store.patients.filter((p) => p.admissionStatus === "Admitted").length;
  const totalBeds = Number(store.settings.totalBeds) || 120;
  // Tie available beds dynamically to admitted patients while keeping realistic ward baseline
  const occupiedBeds = Math.min(
    totalBeds,
    Math.max(admittedPatientsCount, (Number(store.settings.occupiedBedsBase) || 86) + admittedPatientsCount)
  );
  const availableBeds = Math.max(0, totalBeds - occupiedBeds);

  const metrics = {
    doctors: {
      total: store.doctors.length,
      available: store.doctors.filter((d) => d.availability === "Available").length,
      onDuty: store.doctors.filter((d) => d.dutyStatus === "On Duty").length,
      unavailable: store.doctors.filter((d) => d.availability !== "Available").length,
    },
    lab: {
      total: store.labTests.length,
      pending: store.labTests.filter((t) => t.status === "Pending").length,
      processing: store.labTests.filter((t) => t.status === "Processing").length,
      completed: store.labTests.filter((t) => t.status === "Completed").length,
    },
    pharmacy: {
      total: store.medicines.length,
      available: store.medicines.filter(
        (m) => getMedicineStockStatus(m.quantity, m.reorderLevel) === "Available"
      ).length,
      lowStock: store.medicines.filter(
        (m) => getMedicineStockStatus(m.quantity, m.reorderLevel) === "Low Stock"
      ).length,
      outOfStock: store.medicines.filter(
        (m) => getMedicineStockStatus(m.quantity, m.reorderLevel) === "Out of Stock"
      ).length,
      pendingOrders: store.pharmacyOrders.filter((o) => o.status === "Pending").length,
    },
    reception: {
      total: store.receptions.length,
      newRegistrations: store.receptions.filter((r) => r.status === "New").length,
      waiting: store.receptions.filter((r) => r.status === "Waiting").length,
      checkedIn: store.receptions.filter((r) => r.status === "Checked-in").length,
      completed: store.receptions.filter((r) => r.status === "Completed").length,
    },
    patients: {
      total: store.patients.length,
      newPatients: store.patients.filter((p) => p.admissionStatus === "New").length,
      admitted: admittedPatientsCount,
      discharged: store.patients.filter((p) => p.admissionStatus === "Discharged").length,
    },
    nurses: {
      total: store.nurses.length,
      onDuty: store.nurses.filter((n) => n.dutyStatus === "On Duty").length,
      offDuty: store.nurses.filter((n) => n.dutyStatus !== "On Duty").length,
      assigned: store.nurses.filter((n) => n.assigned).length,
    },
    beds: {
      total: totalBeds,
      occupied: occupiedBeds,
      available: availableBeds,
    },
    unreadNotifications: store.notifications.filter((n) => !n.read).length,
  };

  return (
    <HospitalContext.Provider
      value={{
        ...store,
        metrics,
        addDoctor,
        updateDoctor,
        addLabTest,
        updateLabTest,
        addMedicine,
        updateMedicine,
        updatePharmacyOrderStatus,
        addReception,
        updateReception,
        addPatient,
        updatePatient,
        addNurse,
        updateNurse,
        markNotificationRead,
        markAllNotificationsRead,
        clearReadNotifications,
        updateSettings,
        resetHospitalData,
      }}
    >
      {children}
    </HospitalContext.Provider>
  );
}
