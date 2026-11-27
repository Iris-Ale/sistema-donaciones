package com.donaciones.sistema_donaciones.repository;

import com.donaciones.sistema_donaciones.model.Donacion;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository 
public interface DonacionRepository extends MongoRepository<Donacion, String> {
  
}
