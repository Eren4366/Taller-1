import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";

import { API_URL } from '../config/api.config';


export interface FechaResponse{
    fecha: string;
}

@Injectable({providedIn: 'root'})

export class SistemaService{
    private url = `${API_URL}/sistema`;

    constructor(private http: HttpClient){}

    obtenerFecha(){
        return this.http.get<FechaResponse>(this.url+'/fecha');
    }
}