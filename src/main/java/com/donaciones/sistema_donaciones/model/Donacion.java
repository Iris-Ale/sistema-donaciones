package com.donaciones.sistema_donaciones.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import jakarta.validation.constraints.*;

@Document(collection = "Donaciones")
public class Donacion {
    @Id
    private String id;
    @NotBlank(message = "El donante es obligatorio")
    private String donante;
    @Positive(message = "El monto debe ser mayor a 0")
    private double monto;
    @NotBlank(message = "La moneda es obligatoria")
    private String moneda;
    @NotBlank(message = "La causa es obligatoria")
    private String causa;
    @NotBlank(message = "El método de pago es obligatorio")
    private String metodo_pago;
    @NotBlank(message = "La fecha es obligatoria")
    private String fecha;

    //Getters y Setters
    public String getId(){
        return id;
    }

    public void setId(String id){
        this.id = id;
    }

    public String getDonante(){
        return donante;
    }

    public void setDonante(String donante){
        this.donante = donante;
    }

    public double getMonto(){
        return monto;
    }

    public void setMonto(double monto){
        this.monto = monto;
    }

    public String getMoneda(){
        return moneda;
    }

    public void setMoneda(String moneda){
        this.moneda = moneda;
    }

    public String getCausa(){
        return causa;
    }

    public void setCausa(String causa){
        this.causa = causa;
    }

    public String getMetodo_pago(){
        return metodo_pago;
    }

    public void setMetodo_pago(String metodo_pago){
        this.metodo_pago = metodo_pago;
    }

    public String getFecha(){
        return fecha;
    }

    public void setFecha(String fecha){
        this.fecha = fecha;
    }
   
}
