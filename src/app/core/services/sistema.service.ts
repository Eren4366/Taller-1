import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";


export interface FechaResponse{
    fecha: string;
}

@Injectable({providedIn: 'root'})

export class SistemaService{
    private url ='http://localhost:8043/sistema';

    constructor(private http: HttpClient){}

    obtenerFecha(){
        return this.http.get<FechaResponse>(this.url+'/fecha');
    }
}