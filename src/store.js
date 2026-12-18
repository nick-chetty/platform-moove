import React, { createContext, useContext, useState } from 'react';

const Ctx = createContext(null);

export function StoreProvider({ children }) {
  const [role, setRole] = useState(null); // 'customer' | 'driver'
  const [driverProfile, setDriverProfile] = useState(null);
  const [trips, setTrips] = useState([]); // customer history
  const [driverStats, setDriverStats] = useState({ earnings: 0, jobs: 0, history: [] });

  const addTrip = (trip) => setTrips((t) => [trip, ...t]);
  const addDriverJob = (job) =>
    setDriverStats((s) => ({
      earnings: s.earnings + job.payout,
      jobs: s.jobs + 1,
      history: [job, ...s.history],
    }));

  return (
    <Ctx.Provider
      value={{
        role,
        setRole,
        driverProfile,
        setDriverProfile,
        trips,
        addTrip,
        driverStats,
        addDriverJob,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export const useStore = () => useContext(Ctx);
