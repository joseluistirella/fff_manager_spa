import { apiFetch } from "./httpClient";

// UpdateStaticContentSchema: 4 propiedades opcionales (PDF en base64).
// Las que vienen vacias / null no actualizan el archivo.
export type StaticContentKey =
  | "escuela_rurales_becas_estudio"
  | "escuela_rurales_construccion"
  | "fundacion_estatuto"
  | "bien_publico_inst_beneficas";

export type UpdateStaticContentInput = Partial<Record<StaticContentKey, string>>;

// Metadatos de UI: label legible y URI publica del archivo actual (GET /resource/{file_name}).
export type StaticContentMeta = {
  key: StaticContentKey;
  group: string;
  label: string;
  resourcePath: string;
};

export const STATIC_CONTENT_FIELDS: StaticContentMeta[] = [
  {
    key: "escuela_rurales_becas_estudio",
    group: "Escuelas rurales",
    label: "Becas de estudio",
    resourcePath: "resource/Informe_becas_escuelas_rurales.pdf",
  },
  {
    key: "escuela_rurales_construccion",
    group: "Escuelas rurales",
    label: "Construcción",
    resourcePath:
      "resource/Programa_construcci%C3%B3n_escuelas_rurales_desde_2005_p_Web.pdf",
  },
  {
    key: "fundacion_estatuto",
    group: "Fundación",
    label: "Estatuto",
    resourcePath: "resource/estatuto.pdf",
  },
  {
    key: "bien_publico_inst_beneficas",
    group: "Bien público",
    label: "Instituciones benéficas",
    resourcePath: "resource/Listado_entidades_datos_institucional.pdf",
  },
];

export const resourceService = {
  updateStaticContent(input: UpdateStaticContentInput): Promise<void> {
    return apiFetch<void>("/resource/static-content", {
      method: "PATCH",
      body: input,
    });
  },
};
