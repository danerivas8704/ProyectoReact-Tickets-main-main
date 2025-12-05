import { useEffect, useState } from "react";
import { appsettings } from "../../settings/appsetings";
import { Table, Container, Row, Col, Button } from "reactstrap";
import Swal from "sweetalert2";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { ITicketR } from "../../Interfaces/ITicketR";

export const ReporteTickets = () => {
  const [tickets, setTickets] = useState<ITicketR[]>([]);

  useEffect(() => {
    obtenerReporte();
  }, []);

  const obtenerReporte = async () => {
    try {
      const response = await fetch(`${appsettings.apiUrl}Tickets/Reporte`);
      if (!response.ok) throw new Error("Error al obtener reporte de tickets");
      const data = await response.json();

      if (Array.isArray(data)) {
        setTickets(data);
      } else if (data?.data && Array.isArray(data.data)) {
        setTickets(data.data);
      } else {
        setTickets([]);
      }

    } catch (error: any) {
      Swal.fire("Error", error.message, "error");
    }
  };

  // 📌 FUNCIÓN PARA GENERAR PDF INDIVIDUAL
  const generarPDFPorTicket = (ticket: ITicketR) => {
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.text(`Ticket #${ticket.codigoTicket}`, 14, 15);

    doc.setFontSize(12);
    const info = [
      ["Título", ticket.tituloTicket],
      ["Descripción", ticket.descripcionTicket],
      ["Cliente", ticket.nombreCliente],
      ["Categoría", ticket.nombreCategoria],
      ["Prioridad", ticket.nombrePrioridad],
      ["Departamento", ticket.nombreDepto],
      ["Usuario", ticket.nombreUsuario],
      ["Estado", ticket.nombreEstado],
      ["Fecha creación", new Date(ticket.fechaCreacion).toLocaleDateString()],
    ];

    autoTable(doc, {
      head: [["Campo", "Valor"]],
      body: info,
      startY: 25,
      styles: { fontSize: 10 },
      headStyles: {
        fillColor: [33, 37, 41],
        textColor: 255,
      },
    });

    doc.save(`Ticket_${ticket.codigoTicket}.pdf`);
  };

  // 📌 FUNCIÓN PARA GENERAR PDF COMPLETO
  const generarPDF = () => {
    const doc = new jsPDF();

    doc.setFontSize(16);
    doc.text("Reporte General de Tickets", 14, 15);

    const columnas = [
      "Código",
      "Título",
      "Descripción",
      "Cliente",
      "Categoría",
      "Prioridad",
      "Depto",
      "Usuario",
      "Estado",
      "Creación"
    ];

    const filas = tickets.map(t => [
      t.codigoTicket,
      t.tituloTicket,
      t.descripcionTicket,
      t.nombreCliente,
      t.nombreCategoria,
      t.nombrePrioridad,
      t.nombreDepto,
      t.nombreUsuario,
      t.nombreEstado,
      new Date(t.fechaCreacion).toLocaleDateString()
    ]);

    autoTable(doc, {
      head: [columnas],
      body: filas,
      startY: 25,
      styles: { fontSize: 8 },
      headStyles: {
        fillColor: [33, 37, 41],
        textColor: 255
      }
    });

    doc.save("Reporte_Tickets.pdf");
  };

  return (
    <Container className="mt-4">
      <Row className="mb-3">
        <Col className="text-center">
          <h3 className="mb-3">📋 Reporte General de Tickets</h3>

          <Button color="danger" onClick={generarPDF}>
            Descargar PDF General
          </Button>
        </Col>
      </Row>

      <Row>
        <Col>
          <Table striped bordered hover responsive>
            <thead className="table-dark">
              <tr>
                <th>Código</th>
                <th>Título</th>
                <th>Descripción</th>
                <th>Cliente</th>
                <th>Categoría</th>
                <th>Prioridad</th>
                <th>Depto</th>
                <th>Usuario</th>
                <th>Estado</th>
                <th>Creación</th>
                <th>Acciones</th> {/* Nueva columna */}
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.codigoTicket}>
                  <td>{t.codigoTicket}</td>
                  <td>{t.tituloTicket}</td>
                  <td>{t.descripcionTicket}</td>
                  <td>{t.nombreCliente}</td>
                  <td>{t.nombreCategoria}</td>
                  <td>{t.nombrePrioridad}</td>
                  <td>{t.nombreDepto}</td>
                  <td>{t.nombreUsuario}</td>
                  <td>{t.nombreEstado}</td>
                  <td>{new Date(t.fechaCreacion).toLocaleDateString()}</td>
                  
                  {/* Botón por fila */}
                  <td className="text-center">
                    <Button
                      color="primary"
                      size="sm"
                      onClick={() => generarPDFPorTicket(t)}
                    >
                      PDF
                    </Button>
                  </td>

                </tr>
              ))}
            </tbody>
          </Table>
        </Col>
      </Row>
    </Container>
  );
};
