package com.acadnet.config;

import com.acadnet.model.Branch;
import com.acadnet.model.State;
import com.acadnet.repository.BranchRepository;
import com.acadnet.repository.StateRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements ApplicationRunner {

    private final StateRepository stateRepository;
    private final BranchRepository branchRepository;

    @Override
    public void run(ApplicationArguments args) {
        seedStates();
        seedBranches();
    }

    private void seedStates() {
        if (stateRepository.count() > 0) {
            log.info("States already seeded, skipping.");
            return;
        }

        List<State> states = List.of(
                State.builder().name("Andhra Pradesh").code("AP").build(),
                State.builder().name("Arunachal Pradesh").code("AR").build(),
                State.builder().name("Assam").code("AS").build(),
                State.builder().name("Bihar").code("BR").build(),
                State.builder().name("Chhattisgarh").code("CG").build(),
                State.builder().name("Goa").code("GA").build(),
                State.builder().name("Gujarat").code("GJ").build(),
                State.builder().name("Haryana").code("HR").build(),
                State.builder().name("Himachal Pradesh").code("HP").build(),
                State.builder().name("Jharkhand").code("JH").build(),
                State.builder().name("Karnataka").code("KA").build(),
                State.builder().name("Kerala").code("KL").build(),
                State.builder().name("Madhya Pradesh").code("MP").build(),
                State.builder().name("Maharashtra").code("MH").build(),
                State.builder().name("Manipur").code("MN").build(),
                State.builder().name("Meghalaya").code("ML").build(),
                State.builder().name("Mizoram").code("MZ").build(),
                State.builder().name("Nagaland").code("NL").build(),
                State.builder().name("Odisha").code("OR").build(),
                State.builder().name("Punjab").code("PB").build(),
                State.builder().name("Rajasthan").code("RJ").build(),
                State.builder().name("Sikkim").code("SK").build(),
                State.builder().name("Tamil Nadu").code("TN").build(),
                State.builder().name("Telangana").code("TS").build(),
                State.builder().name("Tripura").code("TR").build(),
                State.builder().name("Uttar Pradesh").code("UP").build(),
                State.builder().name("Uttarakhand").code("UK").build(),
                State.builder().name("West Bengal").code("WB").build(),
                State.builder().name("Andaman and Nicobar Islands").code("AN").build(),
                State.builder().name("Chandigarh").code("CH").build(),
                State.builder().name("Dadra and Nagar Haveli and Daman and Diu").code("DD").build(),
                State.builder().name("Delhi").code("DL").build(),
                State.builder().name("Jammu and Kashmir").code("JK").build(),
                State.builder().name("Ladakh").code("LA").build(),
                State.builder().name("Lakshadweep").code("LD").build(),
                State.builder().name("Puducherry").code("PY").build());

        stateRepository.saveAll(states);
        log.info("Seeded {} Indian states successfully.", states.size());
    }

    private void seedBranches() {
        if (branchRepository.count() > 0) {
            log.info("Branches already seeded, skipping.");
            return;
        }

        List<Branch> branches = List.of(
                Branch.builder().name("Computer Science and Engineering").shortName("CSE").build(),
                Branch.builder().name("Information Technology").shortName("IT").build(),
                Branch.builder().name("Electronics and Communication Engineering").shortName("ECE").build(),
                Branch.builder().name("Electrical and Electronics Engineering").shortName("EEE").build(),
                Branch.builder().name("Mechanical Engineering").shortName("ME").build(),
                Branch.builder().name("Civil Engineering").shortName("CE").build(),
                Branch.builder().name("Aerospace Engineering").shortName("AE").build(),
                Branch.builder().name("Chemical Engineering").shortName("CHE").build(),
                Branch.builder().name("Biotechnology").shortName("BT").build(),
                Branch.builder().name("Biomedical Engineering").shortName("BME").build(),
                Branch.builder().name("Artificial Intelligence and Machine Learning").shortName("AIML").build(),
                Branch.builder().name("Data Science").shortName("DS").build(),
                Branch.builder().name("Cyber Security").shortName("CS").build(),
                Branch.builder().name("Automobile Engineering").shortName("AUTO").build(),
                Branch.builder().name("Mining Engineering").shortName("MIN").build(),
                Branch.builder().name("Agricultural Engineering").shortName("AGE").build());

        branchRepository.saveAll(branches);
        log.info("Seeded {} engineering branches successfully.", branches.size());
    }
}
