import { useState } from 'react'
import React from 'react';
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import LineSnapToPoints from './LineSnapToPoints';
import Login from './Login';
import { Navigate, Route, Routes } from 'react-router-dom';
import Dashboard from './Dashboard';

function App() {
  const token = localStorage.getItem("upstock_token");
  return (
    <>
   <Routes> 
    {/* <Route path="*" element={<NotFound />} />
    <Route path="/tools/json-viewer" element={<FeederVIew />} />
    <Route path="/tools/xml-viewer" element={<About />} />
    <Route path="/tools/sql-insert" element={<SqlInsert />} />
    <Route path="/tools/sql-update" element={<SqlUpdate />} />
    <Route path="/tools/json-stringify" element={<JsonStringConverter />} />
    <Route path="/tools/merge-files" element={<MergeFiles />} />
    <Route path="/tools/sql-sld-viewer" element={<SLDViewer />} />
    <Route path="/tools/rmu-mapping" element={<RmuMapping />} /> */}
    <Route path="/" element={token ? <Navigate to="/dashboard" /> : <Login />} />
        <Route path="/dashboard" element={<Dashboard />} />

    {/* <Route path="/three" element={<ThreeScene />} />
    <Route path="/analytics" element={<Portf />} /> */}
    
  </Routes>
    </>
  )
}

export default App
