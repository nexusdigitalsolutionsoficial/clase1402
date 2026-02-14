import { useEffect, useState, useCallback } from 'react';
import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { InputText } from 'primereact/inputtext';
import { FilterMatchMode } from 'primereact/api';
import { Button } from 'primereact/button';
import { Dialog } from 'primereact/dialog';
import { Tag } from 'primereact/tag';
import { Avatar } from 'primereact/avatar';
import { Card } from 'primereact/card';
import { Badge } from 'primereact/badge';
import { ProgressSpinner } from 'primereact/progressspinner';
import { Tooltip } from 'primereact/tooltip';
import { SplitButton } from 'primereact/splitbutton';
import { Chip } from 'primereact/chip';
import { Rating } from 'primereact/rating';

const API = "http://localhost:3000/juegos";

const Listjuegos = () => {
  const [datos, setDatos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [visible, setVisible] = useState(false);
  const [selectedJuego, setSelectedJuego] = useState(null);
  const [hoveredRow, setHoveredRow] = useState(null);
  const [globalFilterValue, setGlobalFilterValue] = useState('');
  const [filters, setFilters] = useState({
    global: { value: null, matchMode: FilterMatchMode.CONTAINS }
  });

  const getDatos = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error('Error en la respuesta del servidor');
      const data = await response.json();
      setDatos(data);
    } catch (error) {
      setError(error);
    } finally {
      setTimeout(() => setLoading(false), 600);
    }
  }, []);

  useEffect(() => {
    getDatos();
  }, [getDatos]);

  const onGlobalFilterChange = (e) => {
    const value = e.target.value;
    setGlobalFilterValue(value);
    setFilters({ global: { value, matchMode: FilterMatchMode.CONTAINS } });
  };

  const clearFilter = () => {
    setGlobalFilterValue('');
    setFilters({ global: { value: null, matchMode: FilterMatchMode.CONTAINS } });
  };

  const renderHeader = () => (
    <div className="header-gaming flex flex-column md:flex-row justify-content-between align-items-center gap-4 p-5">
      <div className="flex flex-column gap-2">
        <h1 className="m-0 text-4xl font-bold gaming-title">
          <i className="pi pi-play-circle mr-3 gaming-icon"></i>
          GAME CENTER
        </h1>
        <p className="m-0 text-gray-400 text-lg gaming-subtitle">Gestión avanzada de biblioteca</p>
      </div>
      
      <div className="flex align-items-center gap-4 w-full md:w-auto">
        <div className="search-container relative flex-1 md:flex-none">
          <i className="pi pi-search search-icon absolute left-0 top-50 transform translate-y-n50 text-primary"></i>
          <InputText
            value={globalFilterValue}
            onChange={onGlobalFilterChange}
            placeholder="Buscar títulos..."
            className="gaming-search w-full md:w-25rem pl-5 pr-5"
          />
          {globalFilterValue && (
            <Button
              icon="pi pi-times"
              className="clear-search p-button-text p-button-rounded absolute right-0 top-50 transform translate-y-n50"
              onClick={clearFilter}
            />
          )}
        </div>
        
        <div className="flex gap-3">
          <Button
            icon="pi pi-plus"
            className="gaming-btn-primary p-button-rounded shadow-6"
            tooltip="Nuevo Juego"
            tooltipOptions={{ position: 'bottom' }}
          />
          <Button
            icon="pi pi-refresh"
            className="gaming-btn-secondary p-button-rounded p-button-outlined"
            onClick={getDatos}
            tooltip="Actualizar"
            loading={loading}
          />
        </div>
      </div>
    </div>
  );

  const imageBodyTemplate = (rowData) => (
    <div className="flex justify-content-center">
      <div className={`game-avatar-container ${hoveredRow === rowData.idjuego ? 'hovered' : ''}`}>
        <div className="game-avatar-glow"></div>
        <Avatar
          image={`/images/${rowData.imagen}`}
          size="large"
          shape="circle"
          className="game-avatar shadow-4"
        />
        <div className="game-avatar-ring"></div>
      </div>
    </div>
  );

  const statusBodyTemplate = (rowData) => {
    const isActive = rowData.idestatus === 1;
    return (
      <div className="flex justify-content-center">
        <div className={`status-pill ${isActive ? 'active' : 'inactive'}`}>
          <span className="status-dot"></span>
          <span className="status-text">{isActive ? 'EN LÍNEA' : 'OFFLINE'}</span>
        </div>
      </div>
    );
  };

  const ratingBodyTemplate = (rowData) => (
    <div className="flex flex-column align-items-center gap-2">
      <Rating 
        value={rowData.valoracion} 
        readOnly 
        stars={5} 
        cancel={false}
        className="gaming-rating"
      />
      <span className="rating-number">{rowData.valoracion}.0</span>
    </div>
  );

  const priceBodyTemplate = (rowData) => (
    <div className="price-tag">
      <span className="price-currency">$</span>
      <span className="price-value">{rowData.precio}</span>
    </div>
  );

  const genreBodyTemplate = (rowData) => (
    <Chip 
      label={rowData.idgenero} 
      className="gaming-chip"
      icon="pi pi-tag"
    />
  );

  const fabricanteBodyTemplate = (rowData) => (
    <div className="flex align-items-center gap-2 justify-content-center">
      <i className="pi pi-building text-primary text-sm"></i>
      <span className="font-semibold text-gray-300">{rowData.idfabricante}</span>
    </div>
  );

  const actionBodyTemplate = (rowData) => {
    const items = [
      {
        label: 'Editar',
        icon: 'pi pi-pencil',
        command: () => console.log('Editar', rowData.idjuego)
      },
      {
        label: 'Eliminar',
        icon: 'pi pi-trash',
        command: () => console.log('Eliminar', rowData.idjuego)
      }
    ];

    return (
      <div className="flex justify-content-center gap-2 action-buttons">
        <Button
          icon="pi pi-eye"
          className="action-btn view p-button-rounded p-button-text"
          onClick={() => handleViewDetails(rowData)}
          tooltip="Ver detalles"
        />
        <SplitButton
          icon="pi pi-ellipsis-h"
          model={items}
          className="action-btn menu p-button-rounded p-button-text"
          buttonClassName="hidden"
        />
      </div>
    );
  };

  const handleViewDetails = (juego) => {
    setSelectedJuego(juego);
    setVisible(true);
  };

  if (loading) {
    return (
      <div className="gaming-loader">
        <div className="loader-content">
          <div className="gaming-spinner">
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
            <div className="spinner-ring"></div>
            <i className="pi pi-gamepad spinner-icon"></i>
          </div>
          <h2 className="loader-text">CARGANDO BIBLIOTECA</h2>
          <div className="loader-bar">
            <div className="loader-progress"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="gaming-error">
        <div className="error-card">
          <div className="error-icon">
            <i className="pi pi-exclamation-triangle"></i>
          </div>
          <h2 className="error-title">ERROR DE CONEXIÓN</h2>
          <p className="error-message">{error.message}</p>
          <Button 
            label="REINTENTAR" 
            icon="pi pi-refresh" 
            className="gaming-btn-primary p-button-rounded mt-4"
            onClick={getDatos}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="gaming-dashboard">
      <Tooltip target=".custom-tooltip" />
      
      <div className="bg-grid"></div>
      <div className="bg-glow bg-glow-1"></div>
      <div className="bg-glow bg-glow-2"></div>

      <div className="dashboard-content p-4 md:p-6">
        <Card className="gaming-table-card border-none shadow-8">
          <DataTable
            value={datos}
            paginator
            rows={10}
            rowsPerPageOptions={[5, 10, 25, 50]}
            filters={filters}
            globalFilterFields={['nombre', 'idestatus', 'idgenero', 'idfabricante']}
            header={renderHeader()}
            emptyMessage={
              <div className="empty-state">
                <i className="pi pi-search text-6xl mb-4"></i>
                <h3>No se encontraron juegos</h3>
                <p>Intenta ajustar los filtros de búsqueda</p>
              </div>
            }
            className="gaming-datatable p-datatable-lg"
            rowHover
            onRowMouseEnter={(e) => setHoveredRow(e.data.idjuego)}
            onRowMouseLeave={() => setHoveredRow(null)}
            responsiveLayout="scroll"
            paginatorClassName="gaming-paginator"
            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            currentPageReportTemplate="Mostrando {first} a {last} de {totalRecords}"
            stripedRows={false}
          >
            <Column 
              field="imagen" 
              header="PORTADA" 
              body={imageBodyTemplate} 
              style={{ width: '100px' }}
              className="text-center"
            />
            <Column 
              field="idjuego" 
              header="ID" 
              sortable 
              style={{ width: '80px' }}
              className="text-center id-column"
            />
            <Column 
              field="nombre" 
              header="TÍTULO" 
              sortable 
              style={{ width: '25%' }}
              body={(rowData) => (
                <div className="game-title-cell">
                  <span className="game-title">{rowData.nombre}</span>
                  <span className="game-id">#{rowData.idjuego}</span>
                </div>
              )}
            />
            <Column 
              field="idestatus" 
              header="ESTADO" 
              body={statusBodyTemplate} 
              style={{ width: '140px' }}
              className="text-center"
            />
            <Column 
              field="idgenero" 
              header="GÉNERO" 
              sortable 
              style={{ width: '150px' }}
              body={genreBodyTemplate}
              className="text-center"
            />
            <Column 
              field="idfabricante" 
              header="DESARROLLADOR" 
              sortable 
              style={{ width: '15%' }}
              body={fabricanteBodyTemplate}
            />
            <Column 
              field="precio" 
              header="PRECIO" 
              sortable 
              body={priceBodyTemplate} 
              style={{ width: '120px' }}
              className="text-center"
            />
            <Column 
              field="valoracion" 
              header="VALORACIÓN" 
              sortable 
              body={ratingBodyTemplate} 
              style={{ width: '160px' }}
              className="text-center"
            />
            <Column 
              header="ACCIONES" 
              body={actionBodyTemplate} 
              style={{ width: '120px' }}
              className="text-center"
            />
          </DataTable>
        </Card>
      </div>

      {/* Dialog Corregido */}
      <Dialog
        visible={visible}
        onHide={() => setVisible(false)}
        modal
        className="gaming-dialog border-none"
        style={{ width: '90vw', maxWidth: '800px' }}
        showHeader={false}
        dismissableMask
        contentStyle={{ padding: 0, overflow: 'hidden' }}
      >
        {selectedJuego && (
          <div className="game-detail-modal">
            {/* Header Hero */}
            <div className="modal-hero">
              <div className="hero-bg"></div>
              <div className="hero-overlay"></div>
              <Button
                icon="pi pi-times"
                className="close-btn p-button-rounded p-button-text"
                onClick={() => setVisible(false)}
              />
              
              <div className="hero-content">
                <div className="game-poster">
                  <div className="poster-glow"></div>
                  <Avatar
                    image={`/images/${selectedJuego.imagen}`}
                    size="xlarge"
                    shape="circle"
                    className="poster-image shadow-8"
                  />
                  <div className="poster-badge">
                    <i className="pi pi-star-fill"></i>
                    <span>{selectedJuego.valoracion}</span>
                  </div>
                </div>
                
                <div className="game-info">
                  <h1 className="game-name">{selectedJuego.nombre}</h1>
                  <div className="game-meta">
                    <Chip label={selectedJuego.idgenero} className="meta-chip" />
                    <span className="meta-divider">•</span>
                    <span className="meta-year">
                      {new Date(selectedJuego.fechapublicacion).getFullYear()}
                    </span>
                    <span className="meta-divider">•</span>
                    <div className={`status-indicator ${selectedJuego.idestatus === 1 ? 'online' : 'offline'}`}>
                      <span className="pulse"></span>
                      {selectedJuego.idestatus === 1 ? 'Disponible' : 'No disponible'}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Content Grid */}
            <div className="modal-body p-4 md:p-5">
              <div className="stats-grid">
                <div className="stat-card price">
                  <div className="stat-icon">
                    <i className="pi pi-dollar"></i>
                  </div>
                  <div className="stat-content">
                    <span className="stat-label">Precio</span>
                    <span className="stat-value">${selectedJuego.precio}</span>
                  </div>
                </div>

                <div className="stat-card date">
                  <div className="stat-icon">
                    <i className="pi pi-calendar"></i>
                  </div>
                  <div className="stat-content">
                    <span className="stat-label">Lanzamiento</span>
                    <span className="stat-value">
                      {new Date(selectedJuego.fechapublicacion).toLocaleDateString('es-ES', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                </div>

                <div className="stat-card dev">
                  <div className="stat-icon">
                    <i className="pi pi-building"></i>
                  </div>
                  <div className="stat-content">
                    <span className="stat-label">Desarrollador</span>
                    <span className="stat-value">{selectedJuego.idfabricante}</span>
                  </div>
                </div>

                <div className="stat-card rating">
                  <div className="stat-icon">
                    <i className="pi pi-star-fill"></i>
                  </div>
                  <div className="stat-content">
                    <span className="stat-label">Valoración</span>
                    <span className="stat-value">{selectedJuego.valoracion}/5</span>
                  </div>
                </div>
              </div>

              <div className="description-section mt-4">
                <h3 className="section-title">
                  <i className="pi pi-align-left mr-2"></i>
                  Descripción
                </h3>
                <p className="description-text">
                  {selectedJuego.descripcion || 'No hay descripción disponible para este título.'}
                </p>
              </div>

              {/* Botones Corregidos - Ahora usan flex-wrap y tamaños responsive */}
              <div className="modal-actions">
                <Button
                  label="Editar"
                  icon="pi pi-pencil"
                  className="gaming-btn-primary action-button"
                />
                <Button
                  label="Cerrar"
                  icon="pi pi-times"
                  className="gaming-btn-secondary action-button"
                  onClick={() => setVisible(false)}
                />
              </div>
            </div>
          </div>
        )}
      </Dialog>

      <style>{`
        :root {
          --primary: #6366f1;
          --primary-dark: #4f46e5;
          --secondary: #ec4899;
          --accent: #06b6d4;
          --dark: #0f172a;
          --darker: #020617;
          --surface: #1e293b;
          --text: #f8fafc;
          --text-muted: #94a3b8;
          --success: #10b981;
          --danger: #ef4444;
          --warning: #f59e0b;
        }

        .gaming-dashboard {
          min-height: 100vh;
          background: linear-gradient(135deg, var(--darker) 0%, var(--dark) 100%);
          position: relative;
          overflow-x: hidden;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        }

        .bg-grid {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background-image: 
            linear-gradient(rgba(99, 102, 241, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(99, 102, 241, 0.03) 1px, transparent 1px);
          background-size: 50px 50px;
          pointer-events: none;
          z-index: 0;
        }

        .bg-glow {
          position: fixed;
          border-radius: 50%;
          filter: blur(100px);
          opacity: 0.15;
          pointer-events: none;
          z-index: 0;
        }

        .bg-glow-1 {
          width: 600px;
          height: 600px;
          background: var(--primary);
          top: -200px;
          right: -200px;
          animation: float 20s infinite ease-in-out;
        }

        .bg-glow-2 {
          width: 400px;
          height: 400px;
          background: var(--secondary);
          bottom: -100px;
          left: -100px;
          animation: float 25s infinite ease-in-out reverse;
        }

        @keyframes float {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(30px, -30px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
        }

        .dashboard-content {
          position: relative;
          z-index: 1;
        }

        .header-gaming {
          background: linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(15, 23, 42, 0.9) 100%);
          border-bottom: 1px solid rgba(99, 102, 241, 0.2);
          position: relative;
          overflow: hidden;
        }

        .header-gaming::before {
          content: '';
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 2px;
          background: linear-gradient(90deg, transparent, var(--primary), transparent);
          animation: scan 3s linear infinite;
        }

        @keyframes scan {
          0% { left: -100%; }
          100% { left: 100%; }
        }

        .gaming-title {
          background: linear-gradient(135deg, #fff 0%, var(--accent) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          text-shadow: 0 0 30px rgba(99, 102, 241, 0.3);
          letter-spacing: -1px;
        }

        .gaming-icon {
          background: linear-gradient(135deg, var(--primary), var(--secondary));
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          filter: drop-shadow(0 0 10px rgba(99, 102, 241, 0.5));
        }

        .gaming-subtitle {
          letter-spacing: 2px;
          text-transform: uppercase;
          font-size: 0.85rem;
        }

        .search-container {
          position: relative;
        }

        .gaming-search {
          background: rgba(15, 23, 42, 0.6) !important;
          border: 2px solid rgba(99, 102, 241, 0.3) !important;
          border-radius: 50px !important;
          color: var(--text) !important;
          padding: 1rem 1.5rem 1rem 3rem !important;
          font-size: 1rem;
          transition: all 0.3s ease;
          backdrop-filter: blur(10px);
        }

        .gaming-search:focus {
          border-color: var(--primary) !important;
          box-shadow: 0 0 20px rgba(99, 102, 241, 0.3) !important;
          outline: none;
        }

        .search-icon {
          left: 1.2rem;
          font-size: 1.2rem;
          color: var(--primary);
        }

        .clear-search {
          right: 0.5rem;
          color: var(--text-muted) !important;
        }

        .gaming-btn-primary {
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%) !important;
          border: none !important;
          width: 3.5rem;
          height: 3.5rem;
          box-shadow: 0 0 20px rgba(99, 102, 241, 0.4) !important;
          transition: all 0.3s ease !important;
        }

        .gaming-btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 25px rgba(99, 102, 241, 0.6) !important;
        }

        .gaming-btn-secondary {
          border-color: rgba(99, 102, 241, 0.5) !important;
          color: var(--text) !important;
          width: 3.5rem;
          height: 3.5rem;
          transition: all 0.3s ease !important;
        }

        .gaming-btn-secondary:hover {
          background: rgba(99, 102, 241, 0.1) !important;
          border-color: var(--primary) !important;
        }

        .gaming-table-card {
          background: rgba(30, 41, 59, 0.4) !important;
          backdrop-filter: blur(20px);
          border: 1px solid rgba(99, 102, 241, 0.1);
          border-radius: 24px;
          overflow: hidden;
        }

        .gaming-datatable .p-datatable-thead > tr > th {
          background: rgba(15, 23, 42, 0.6) !important;
          color: var(--accent) !important;
          border-bottom: 2px solid rgba(99, 102, 241, 0.2) !important;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 1px;
          font-size: 0.75rem;
          padding: 1.5rem 1rem;
        }

        .gaming-datatable .p-datatable-tbody > tr {
          background: transparent !important;
          transition: all 0.3s ease;
          border-bottom: 1px solid rgba(99, 102, 241, 0.05);
        }

        .gaming-datatable .p-datatable-tbody > tr:hover {
          background: rgba(99, 102, 241, 0.05) !important;
          transform: scale(1.01);
          box-shadow: 0 5px 20px rgba(0, 0, 0, 0.2);
          z-index: 10;
          position: relative;
        }

        .gaming-datatable .p-datatable-tbody > tr > td {
          border: none !important;
          padding: 1.5rem 1rem;
          color: var(--text);
        }

        .game-avatar-container {
          position: relative;
          width: 60px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .game-avatar {
          width: 50px !important;
          height: 50px !important;
          border: 3px solid rgba(99, 102, 241, 0.3);
          transition: all 0.3s ease;
          position: relative;
          z-index: 2;
        }

        .game-avatar-glow {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(99, 102, 241, 0.4) 0%, transparent 70%);
          opacity: 0;
          transition: all 0.3s ease;
          filter: blur(10px);
        }

        .game-avatar-ring {
          position: absolute;
          width: 100%;
          height: 100%;
          border: 2px solid transparent;
          border-top-color: var(--primary);
          border-radius: 50%;
          animation: spin 3s linear infinite;
          opacity: 0;
          transition: all 0.3s ease;
        }

        .game-avatar-container.hovered .game-avatar-glow,
        .game-avatar-container.hovered .game-avatar-ring {
          opacity: 1;
        }

        .game-avatar-container.hovered .game-avatar {
          transform: scale(1.1);
          border-color: var(--primary);
          box-shadow: 0 0 20px rgba(99, 102, 241, 0.5);
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .id-column {
          font-family: 'Courier New', monospace;
          color: var(--accent) !important;
          font-weight: bold;
          font-size: 0.9rem;
        }

        .game-title-cell {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .game-title {
          font-weight: 700;
          font-size: 1.1rem;
          color: var(--text);
          transition: color 0.3s ease;
        }

        .game-id {
          font-size: 0.75rem;
          color: var(--text-muted);
          font-family: 'Courier New', monospace;
        }

        tr:hover .game-title {
          color: var(--accent);
          text-shadow: 0 0 20px rgba(6, 182, 212, 0.3);
        }

        .status-pill {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 1rem;
          border-radius: 50px;
          font-size: 0.75rem;
          font-weight: 700;
          letter-spacing: 1px;
          transition: all 0.3s ease;
        }

        .status-pill.active {
          background: rgba(16, 185, 129, 0.15);
          color: var(--success);
          border: 1px solid rgba(16, 185, 129, 0.3);
          box-shadow: 0 0 15px rgba(16, 185, 129, 0.2);
        }

        .status-pill.inactive {
          background: rgba(239, 68, 68, 0.15);
          color: var(--danger);
          border: 1px solid rgba(239, 68, 68, 0.3);
        }

        .status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background: currentColor;
          box-shadow: 0 0 10px currentColor;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }

        .gaming-chip {
          background: rgba(99, 102, 241, 0.15) !important;
          border: 1px solid rgba(99, 102, 241, 0.3) !important;
          color: var(--primary) !important;
          font-weight: 600;
          transition: all 0.3s ease;
        }

        .gaming-chip:hover {
          background: rgba(99, 102, 241, 0.25) !important;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(99, 102, 241, 0.2);
        }

        .gaming-chip .p-chip-icon {
          color: var(--primary);
        }

        .price-tag {
          display: inline-flex;
          align-items: baseline;
          gap: 0.1rem;
          background: linear-gradient(135deg, rgba(16, 185, 129, 0.15) 0%, rgba(5, 150, 105, 0.15) 100%);
          padding: 0.5rem 1rem;
          border-radius: 12px;
          border: 1px solid rgba(16, 185, 129, 0.3);
        }

        .price-currency {
          font-size: 0.9rem;
          color: var(--success);
          font-weight: 700;
        }

        .price-value {
          font-size: 1.3rem;
          color: var(--success);
          font-weight: 800;
          text-shadow: 0 0 10px rgba(16, 185, 129, 0.3);
        }

        .gaming-rating .p-rating-icon {
          color: var(--warning) !important;
          font-size: 1.2rem;
          filter: drop-shadow(0 0 5px rgba(245, 158, 11, 0.5));
        }

        .rating-number {
          font-size: 0.85rem;
          color: var(--warning);
          font-weight: 700;
        }

        .action-buttons {
          opacity: 0.7;
          transition: all 0.3s ease;
        }

        tr:hover .action-buttons {
          opacity: 1;
        }

        .action-btn {
          width: 2.5rem !important;
          height: 2.5rem !important;
          transition: all 0.3s ease !important;
        }

        .action-btn.view {
          color: var(--accent) !important;
        }

        .action-btn.view:hover {
          background: rgba(6, 182, 212, 0.1) !important;
          transform: scale(1.1);
        }

        .action-btn.menu {
          color: var(--text-muted) !important;
        }

        .action-btn.menu:hover {
          color: var(--text) !important;
          background: rgba(255, 255, 255, 0.1) !important;
        }

        .gaming-paginator {
          background: rgba(15, 23, 42, 0.6) !important;
          border-top: 1px solid rgba(99, 102, 241, 0.2) !important;
          padding: 1rem;
        }

        .gaming-paginator .p-paginator-page,
        .gaming-paginator .p-paginator-prev,
        .gaming-paginator .p-paginator-next {
          color: var(--text) !important;
          border-radius: 50%;
          min-width: 2.5rem;
          height: 2.5rem;
          transition: all 0.3s ease;
        }

        .gaming-paginator .p-paginator-page.p-highlight {
          background: var(--primary) !important;
          color: white !important;
          box-shadow: 0 0 15px rgba(99, 102, 241, 0.5);
        }

        .empty-state {
          text-align: center;
          padding: 4rem 2rem;
          color: var(--text-muted);
        }

        .empty-state i {
          color: rgba(99, 102, 241, 0.3);
          margin-bottom: 1rem;
        }

        .empty-state h3 {
          color: var(--text);
          margin-bottom: 0.5rem;
        }

        .gaming-loader {
          min-height: 100vh;
          background: var(--darker);
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
        }

        .loader-content {
          text-align: center;
          z-index: 1;
        }

        .gaming-spinner {
          position: relative;
          width: 120px;
          height: 120px;
          margin: 0 auto 2rem;
        }

        .spinner-ring {
          position: absolute;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          border: 3px solid transparent;
          border-top-color: var(--primary);
          animation: spin 1s linear infinite;
        }

        .spinner-ring:nth-child(1) {
          width: 100%;
          height: 100%;
          animation-duration: 1.5s;
        }

        .spinner-ring:nth-child(2) {
          width: 80%;
          height: 80%;
          top: 10%;
          left: 10%;
          border-top-color: var(--secondary);
          animation-duration: 1s;
          animation-direction: reverse;
        }

        .spinner-ring:nth-child(3) {
          width: 60%;
          height: 60%;
          top: 20%;
          left: 20%;
          border-top-color: var(--accent);
          animation-duration: 0.8s;
        }

        .spinner-icon {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-size: 2.5rem;
          color: var(--primary);
          animation: bounce 1s ease infinite;
        }

        @keyframes bounce {
          0%, 100% { transform: translate(-50%, -50%) scale(1); }
          50% { transform: translate(-50%, -50%) scale(1.2); }
        }

        .loader-text {
          color: var(--text);
          font-size: 1.5rem;
          letter-spacing: 4px;
          margin-bottom: 2rem;
          text-shadow: 0 0 20px rgba(99, 102, 241, 0.5);
          animation: glow 2s ease-in-out infinite alternate;
        }

        @keyframes glow {
          from { text-shadow: 0 0 20px rgba(99, 102, 241, 0.5); }
          to { text-shadow: 0 0 30px rgba(99, 102, 241, 0.8), 0 0 40px rgba(236, 72, 153, 0.3); }
        }

        .loader-bar {
          width: 200px;
          height: 4px;
          background: rgba(99, 102, 241, 0.2);
          border-radius: 2px;
          margin: 0 auto;
          overflow: hidden;
          position: relative;
        }

        .loader-progress {
          position: absolute;
          height: 100%;
          width: 40%;
          background: linear-gradient(90deg, var(--primary), var(--secondary));
          border-radius: 2px;
          animation: loading 1.5s ease-in-out infinite;
          box-shadow: 0 0 10px var(--primary);
        }

        @keyframes loading {
          0% { left: -40%; }
          100% { left: 100%; }
        }

        .gaming-error {
          min-height: 100vh;
          background: var(--darker);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 2rem;
        }

        .error-card {
          background: rgba(30, 41, 59, 0.6);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(239, 68, 68, 0.3);
          border-radius: 24px;
          padding: 3rem;
          text-align: center;
          max-width: 500px;
          box-shadow: 0 20px 60px rgba(239, 68, 68, 0.2);
        }

        .error-icon {
          width: 80px;
          height: 80px;
          background: rgba(239, 68, 68, 0.2);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 1.5rem;
          border: 2px solid rgba(239, 68, 68, 0.5);
          animation: shake 0.5s ease-in-out;
        }

        .error-icon i {
          font-size: 2.5rem;
          color: var(--danger);
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-10px); }
          75% { transform: translateX(10px); }
        }

        .error-title {
          color: var(--danger);
          font-size: 1.5rem;
          margin-bottom: 1rem;
          letter-spacing: 2px;
        }

        .error-message {
          color: var(--text-muted);
          line-height: 1.6;
        }

        /* Dialog Gaming - CORREGIDO */
        .gaming-dialog {
          border-radius: 24px;
          overflow: hidden;
          max-width: 95vw !important;
        }

        .gaming-dialog .p-dialog-content {
          background: transparent;
          padding: 0;
          overflow: hidden;
        }

        .game-detail-modal {
          background: var(--surface);
          border-radius: 24px;
          overflow: hidden;
          max-height: 90vh;
          overflow-y: auto;
        }

        /* Modal Hero */
        .modal-hero {
          position: relative;
          min-height: 200px;
          padding: 1.5rem;
          overflow: hidden;
        }

        .hero-bg {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
          opacity: 0.8;
        }

        .hero-bg::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.05'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
        }

        .hero-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 50%;
          background: linear-gradient(to top, var(--surface), transparent);
        }

        .close-btn {
          position: absolute;
          top: 1rem;
          right: 1rem;
          color: white !important;
          background: rgba(255, 255, 255, 0.1) !important;
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.2) !important;
          z-index: 10;
          transition: all 0.3s ease !important;
          width: 2.5rem !important;
          height: 2.5rem !important;
        }

        .close-btn:hover {
          background: rgba(255, 255, 255, 0.2) !important;
          transform: rotate(90deg);
        }

        .hero-content {
          position: relative;
          z-index: 5;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 1rem;
          padding-top: 1rem;
        }

        @media (min-width: 768px) {
          .hero-content {
            flex-direction: row;
            text-align: left;
            align-items: flex-end;
            gap: 2rem;
          }
        }

        .game-poster {
          position: relative;
          flex-shrink: 0;
        }

        .poster-glow {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 140%;
          height: 140%;
          background: radial-gradient(circle, rgba(99, 102, 241, 0.6) 0%, transparent 70%);
          filter: blur(20px);
          animation: pulse-glow 3s ease-in-out infinite;
        }

        @keyframes pulse-glow {
          0%, 100% { opacity: 0.6; transform: translate(-50%, -50%) scale(1); }
          50% { opacity: 1; transform: translate(-50%, -50%) scale(1.1); }
        }

        .poster-image {
          width: 100px !important;
          height: 100px !important;
          border: 4px solid var(--surface) !important;
          box-shadow: 0 10px 40px rgba(0, 0, 0, 0.4) !important;
          position: relative;
          z-index: 2;
        }

        @media (min-width: 768px) {
          .poster-image {
            width: 140px !important;
            height: 140px !important;
          }
        }

        .poster-badge {
          position: absolute;
          bottom: -5px;
          right: -5px;
          background: linear-gradient(135deg, var(--warning), #f97316);
          color: white;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          font-size: 0.8rem;
          box-shadow: 0 5px 20px rgba(245, 158, 11, 0.4);
          z-index: 3;
          border: 3px solid var(--surface);
        }

        @media (min-width: 768px) {
          .poster-badge {
            width: 50px;
            height: 50px;
            font-size: 0.9rem;
            bottom: -10px;
            right: -10px;
          }
        }

        .poster-badge i {
          font-size: 0.6rem;
          margin-bottom: -2px;
        }

        @media (min-width: 768px) {
          .poster-badge i {
            font-size: 0.7rem;
          }
        }

        .game-info {
          flex: 1;
        }

        .game-name {
          color: white;
          font-size: 1.5rem;
          font-weight: 800;
          margin: 0 0 0.5rem 0;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
          line-height: 1.2;
          word-break: break-word;
        }

        @media (min-width: 768px) {
          .game-name {
            font-size: 2.5rem;
            margin-bottom: 1rem;
          }
        }

        .game-meta {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        @media (min-width: 768px) {
          .game-meta {
            justify-content: flex-start;
            gap: 1rem;
          }
        }

        .meta-chip {
          background: rgba(255, 255, 255, 0.15) !important;
          color: white !important;
          border: 1px solid rgba(255, 255, 255, 0.3) !important;
          backdrop-filter: blur(10px);
          font-size: 0.75rem;
        }

        @media (min-width: 768px) {
          .meta-chip {
            font-size: 0.9rem;
          }
        }

        .meta-divider {
          color: rgba(255, 255, 255, 0.5);
        }

        .meta-year {
          color: rgba(255, 255, 255, 0.9);
          font-weight: 600;
          font-size: 0.85rem;
        }

        @media (min-width: 768px) {
          .meta-year {
            font-size: 1rem;
          }
        }

        .status-indicator {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.3rem 0.8rem;
          border-radius: 50px;
          font-size: 0.75rem;
          font-weight: 600;
          backdrop-filter: blur(10px);
        }

        @media (min-width: 768px) {
          .status-indicator {
            font-size: 0.85rem;
            padding: 0.4rem 1rem;
          }
        }

        .status-indicator.online {
          background: rgba(16, 185, 129, 0.2);
          color: #6ee7b7;
          border: 1px solid rgba(16, 185, 129, 0.4);
        }

        .status-indicator.offline {
          background: rgba(239, 68, 68, 0.2);
          color: #fca5a5;
          border: 1px solid rgba(239, 68, 68, 0.4);
        }

        .pulse {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
          animation: pulse-dot 2s infinite;
        }

        @media (min-width: 768px) {
          .pulse {
            width: 8px;
            height: 8px;
          }
        }

        @keyframes pulse-dot {
          0% { box-shadow: 0 0 0 0 currentColor; }
          70% { box-shadow: 0 0 0 10px transparent; }
          100% { box-shadow: 0 0 0 0 transparent; }
        }

        /* Modal Body */
        .modal-body {
          background: var(--surface);
        }

        /* Stats Grid */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 1rem;
        }

        @media (min-width: 640px) {
          .stats-grid {
            grid-template-columns: repeat(4, 1fr);
            gap: 1.5rem;
          }
        }

        .stat-card {
          background: rgba(15, 23, 42, 0.6);
          border: 1px solid rgba(99, 102, 241, 0.2);
          border-radius: 16px;
          padding: 1rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          gap: 0.5rem;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        @media (min-width: 640px) {
          .stat-card {
            flex-direction: row;
            text-align: left;
            padding: 1.5rem;
            gap: 1rem;
          }
        }

        .stat-card::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 4px;
          transition: all 0.3s ease;
        }

        @media (min-width: 640px) {
          .stat-card::before {
            width: 4px;
            height: 100%;
          }
        }

        .stat-card:hover {
          transform: translateY(-3px);
          border-color: rgba(99, 102, 241, 0.4);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
        }

        .stat-card.price::before { background: var(--success); }
        .stat-card.date::before { background: var(--accent); }
        .stat-card.dev::before { background: var(--primary); }
        .stat-card.rating::before { background: var(--warning); }

        .stat-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2rem;
          flex-shrink: 0;
        }

        @media (min-width: 640px) {
          .stat-icon {
            width: 50px;
            height: 50px;
            border-radius: 12px;
            font-size: 1.5rem;
          }
        }

        .stat-card.price .stat-icon { background: rgba(16, 185, 129, 0.2); color: var(--success); }
        .stat-card.date .stat-icon { background: rgba(6, 182, 212, 0.2); color: var(--accent); }
        .stat-card.dev .stat-icon { background: rgba(99, 102, 241, 0.2); color: var(--primary); }
        .stat-card.rating .stat-icon { background: rgba(245, 158, 11, 0.2); color: var(--warning); }

        .stat-content {
          display: flex;
          flex-direction: column;
          min-width: 0;
        }

        .stat-label {
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-bottom: 0.25rem;
        }

        @media (min-width: 640px) {
          .stat-label {
            font-size: 0.85rem;
          }
        }

        .stat-value {
          font-size: 1rem;
          font-weight: 700;
          color: var(--text);
          word-break: break-word;
        }

        @media (min-width: 640px) {
          .stat-value {
            font-size: 1.3rem;
          }
        }

        .stat-card.price .stat-value { color: var(--success); }
        .stat-card.rating .stat-value { color: var(--warning); }

        /* Description */
        .description-section {
          background: rgba(15, 23, 42, 0.4);
          border-radius: 16px;
          padding: 1.5rem;
          border: 1px solid rgba(99, 102, 241, 0.1);
        }

        @media (min-width: 768px) {
          .description-section {
            padding: 2rem;
          }
        }

        .section-title {
          color: var(--text);
          font-size: 1.1rem;
          margin: 0 0 1rem 0;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        @media (min-width: 768px) {
          .section-title {
            font-size: 1.2rem;
          }
        }

        .section-title i {
          color: var(--primary);
        }

        .description-text {
          color: var(--text-muted);
          line-height: 1.8;
          font-size: 0.95rem;
          margin: 0;
        }

        @media (min-width: 768px) {
          .description-text {
            font-size: 1.05rem;
          }
        }

        /* Modal Actions - CORREGIDO */
        .modal-actions {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          margin-top: 2rem;
          padding-top: 2rem;
          border-top: 1px solid rgba(99, 102, 241, 0.2);
        }

        @media (min-width: 480px) {
          .modal-actions {
            flex-direction: row;
            justify-content: center;
            gap: 1.5rem;
          }
        }

        .action-button {
          width: 100%;
          padding: 1rem !important;
          font-size: 1rem !important;
          border-radius: 50px !important;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        @media (min-width: 480px) {
          .action-button {
            width: auto;
            min-width: 150px;
            padding: 1rem 2rem !important;
          }
        }

        .modal-actions .gaming-btn-primary {
          background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%) !important;
          border: none !important;
          box-shadow: 0 4px 15px rgba(99, 102, 241, 0.4) !important;
        }

        .modal-actions .gaming-btn-secondary {
          border: 2px solid rgba(99, 102, 241, 0.5) !important;
          color: var(--text) !important;
          background: transparent !important;
        }

        .modal-actions .gaming-btn-secondary:hover {
          background: rgba(99, 102, 241, 0.1) !important;
          border-color: var(--primary) !important;
        }

        /* Scrollbar personalizada para el modal */
        .game-detail-modal::-webkit-scrollbar {
          width: 8px;
        }

        .game-detail-modal::-webkit-scrollbar-track {
          background: rgba(15, 23, 42, 0.3);
        }

        .game-detail-modal::-webkit-scrollbar-thumb {
          background: rgba(99, 102, 241, 0.5);
          border-radius: 4px;
        }

        .game-detail-modal::-webkit-scrollbar-thumb:hover {
          background: rgba(99, 102, 241, 0.7);
        }
      `}</style>
    </div>
  );
};

export default Listjuegos;