import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

export const alertaError = (msg) => {
  Swal.fire({
    icon: "error",
    title: "Error",
    text: msg || "Ocurrió un error",
    confirmButtonColor: "#0d47a1",
  });
};

export const alertaOk = (msg) => {
  Swal.fire({
    icon: "success",
    title: "Éxito",
    text: msg || "Operación realizada correctamente",
    confirmButtonColor: "#0d47a1",
  });
};

export const alertaInfo = (msg) => {
  Swal.fire({
    icon: "info",
    title: "Información",
    text: msg || "",
    confirmButtonColor: "#0d47a1",
  });
};

export const alertaConfirmar = async (msg) => {
  return Swal.fire({
    icon: "question",
    title: "Confirmar",
    text: msg || "¿Seguro?",
    showCancelButton: true,
    confirmButtonColor: "#0d47a1",
    cancelButtonColor: "#b0bec5",
    confirmButtonText: "Sí",
    cancelButtonText: "Cancelar",
  });
};