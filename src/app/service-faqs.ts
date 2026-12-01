// src/app/service-faqs.ts
// One entry per service slug. Used by BOTH the visible FAQ section
// (service-faq.component.ts) and the FAQPage JSON-LD (schema.service.ts),
// so the markup always matches what visitors can see.
//
// Answers are based on the text already on your treatment pages.
// Dr. Mundhada should review them before publishing.

export interface FaqItem {
  q: string;
  a: string;
}

export const SERVICE_FAQS: Record<string, FaqItem[]> = {

  // ===================== KNEE =====================
  'knee-replacement-in-nagpur': [
    {
      q: 'How long does a knee replacement last?',
      a: 'Modern knee implants typically last 15 to 20 years or more. How long yours lasts depends on your age, weight, activity level and how well you follow your rehabilitation plan.'
    },
    {
      q: 'How long is the hospital stay after knee replacement?',
      a: 'Most patients stay in hospital for 1 to 3 days and begin physiotherapy soon after surgery.'
    },
    {
      q: 'When can I return to normal activities after knee replacement?',
      a: 'Many patients return to their regular daily routine within 6 to 12 weeks, and can go back to low-impact activities such as walking, cycling and swimming.'
    },
    {
      q: 'What types of knee replacement are there?',
      a: 'The main types are total knee replacement, partial knee replacement, and revision knee replacement, which is a second surgery if an earlier implant fails or wears out.'
    }
  ],

  'acl-pcl-tear-treatment-in-nagpur': [
    {
      q: 'Is ACL surgery necessary?',
      a: 'Not always. Partial tears or lower-demand patients may do well with rest, bracing and physiotherapy. Complete tears, especially in active people with a knee that gives way, usually need surgical reconstruction. The right choice is made after examination and MRI.'
    },
    {
      q: 'How long does recovery take after ACL reconstruction?',
      a: 'Recovery follows a structured rehabilitation programme, and full recovery typically takes 6 to 9 months.'
    },
    {
      q: 'Does a PCL tear always need surgery?',
      a: 'No. PCL injuries often heal without surgery, but severe tears or combined ligament injuries may need surgical repair.'
    }
  ],

  'meniscus-tear-treatment-in-nagpur': [
    {
      q: 'Does every meniscus tear need surgery?',
      a: 'No. Minor tears may heal with rest, anti-inflammatory medication and physiotherapy. Severe or persistent tears, especially with locking of the knee, may need arthroscopic surgery.'
    },
    {
      q: 'What are the symptoms of a meniscus tear?',
      a: 'Common symptoms are sharp pain when twisting or squatting, swelling and stiffness, a locking or catching sensation, and difficulty straightening the leg.'
    },
    {
      q: 'How long is recovery after a meniscus tear?',
      a: 'For minor tears, return to sport is usually possible after 4 to 8 weeks. After surgical repair, full recovery takes about 3 to 6 months.'
    }
  ],

  'cartilage-injury-treatment-in-nagpur': [
    {
      q: 'Can damaged knee cartilage heal on its own?',
      a: 'Cartilage has limited ability to heal because it has no blood supply. Early assessment and treatment can help prevent the damage from progressing.'
    },
    {
      q: 'What are the treatment options for a cartilage injury?',
      a: 'Options include rest and anti-inflammatory medication, hyaluronic acid injections, physiotherapy, and minimally invasive surgery such as microfracture or cartilage grafts, depending on the severity.'
    },
    {
      q: 'How is a cartilage injury diagnosed?',
      a: 'Diagnosis is usually made with a physical examination and MRI, and sometimes with arthroscopy.'
    }
  ],

  'knee-arthroscopy-in-nagpur': [
    {
      q: 'Is knee arthroscopy painful?',
      a: 'The procedure is done under anaesthesia. You may feel mild discomfort afterwards, but pain is significantly less than with open surgery.'
    },
    {
      q: 'Can I go home on the same day after knee arthroscopy?',
      a: 'In most cases, yes. Knee arthroscopy is often performed as a day-care procedure.'
    },
    {
      q: 'How soon can I return to work after knee arthroscopy?',
      a: 'Most patients walk within a few days and return to work or light activities in 1 to 2 weeks. Athletes may need 4 to 6 weeks for full recovery.'
    }
  ],

  'high-tibial-osteotomy-hto-in-nagpur': [
    {
      q: 'Who is a candidate for high tibial osteotomy (HTO)?',
      a: 'HTO is suited to active patients, usually under 60, with early knee arthritis limited to one side of the joint, often with a bow-legged alignment, who want to delay knee replacement.'
    },
    {
      q: 'What is the recovery after HTO?',
      a: 'Recovery involves protected weight-bearing with crutches for 6 to 8 weeks, followed by physiotherapy. Most patients return to daily activities and light sports within 3 to 6 months.'
    },
    {
      q: 'Can HTO delay or avoid knee replacement?',
      a: 'Yes. By realigning the knee and shifting weight to the healthier side, HTO can delay or prevent the need for a total knee replacement in many patients.'
    }
  ],

  'knee-deformity-correction-in-nagpur': [
    {
      q: 'What are knee deformities?',
      a: 'Knee deformities are abnormal alignment of the knee joint. Common types are genu varum (bow legs) and genu valgum (knock knees).'
    },
    {
      q: 'Will my child outgrow bow legs or knock knees?',
      a: 'Many children self-correct as they grow. A deformity that persists or worsens after age 10 should be evaluated by an orthopaedic specialist.'
    },
    {
      q: 'How are knee deformities treated?',
      a: 'Mild cases may be managed with physiotherapy and braces. Severe cases may need surgical correction such as guided growth in children, osteotomy for realignment, or knee replacement in advanced arthritis.'
    }
  ],

  'knee-arthritis-treatment-in-nagpur': [
    {
      q: 'What are the early signs of knee arthritis?',
      a: 'Early signs include persistent knee pain, stiffness after rest or in the morning, swelling, and a cracking or grinding feeling when you move the knee.'
    },
    {
      q: 'Does knee arthritis always need a knee replacement?',
      a: 'No. Weight management, physiotherapy, medication, injections and braces are tried first. Knee replacement is considered for advanced arthritis when these no longer control the pain.'
    },
    {
      q: 'When should I see an orthopaedic surgeon for knee pain?',
      a: 'See a surgeon if knee pain or stiffness limits walking or climbing stairs despite medication and physiotherapy.'
    }
  ],

  // ===================== HIP =====================
  'total-hip-replacement-in-nagpur': [
    {
      q: 'Who needs a total hip replacement?',
      a: 'Total hip replacement is usually recommended for severe hip arthritis, hip fractures, or when earlier treatments have failed and chronic pain limits daily life.'
    },
    {
      q: 'What surgical approaches are used for hip replacement?',
      a: 'The two common approaches are the posterior approach and the anterior approach. The best one for you depends on your anatomy and condition.'
    },
    {
      q: 'What are the benefits of total hip replacement?',
      a: 'The main benefits are pain relief, improved mobility and a better quality of life.'
    }
  ],

  'hemi-hip-replacement-in-nagpur': [
    {
      q: 'What is a hemi hip replacement?',
      a: 'A hemi replacement (hemiarthroplasty) replaces only one half of the hip joint, usually the femoral head, instead of the whole joint.'
    },
    {
      q: 'When is a hemi hip replacement used?',
      a: 'It is commonly used for certain hip fractures in elderly patients, or when the femoral head is no longer functional.'
    },
    {
      q: 'Is recovery faster than after a total hip replacement?',
      a: 'It is a less invasive procedure than total replacement and is associated with faster recovery.'
    }
  ],

  'avn-hip-treatment-in-nagpur': [
    {
      q: 'What is AVN (avascular necrosis) of the hip?',
      a: 'AVN occurs when blood flow to the femoral head is reduced, which can lead to bone collapse and damage to the hip joint.'
    },
    {
      q: 'Can AVN of the hip be treated without a hip replacement?',
      a: 'In early stages (stage I or II), joint-preserving options such as core decompression or bone grafting can reduce pain and help prevent the joint from collapsing.'
    },
    {
      q: 'Why is early diagnosis of AVN important?',
      a: 'Early diagnosis gives more treatment options and helps avoid joint destruction.'
    }
  ],

  'pelvi-acetabular-fracture-treatment-in-nagpur': [
    {
      q: 'What is a pelvi-acetabular fracture?',
      a: 'It is a complex injury involving the pelvis and the socket of the hip joint, often caused by high-impact trauma such as road accidents.'
    },
    {
      q: 'How is a pelvi-acetabular fracture treated?',
      a: 'Treatment is usually surgical, using open reduction and internal fixation (ORIF) to give stable fixation and restore the hip anatomy.'
    },
    {
      q: 'Why is surgery important for these fractures?',
      a: 'Proper surgical management is crucial for restoring mobility and function, especially when the fracture has displaced the joint.'
    }
  ],

  'core-decompression-hip-in-nagpur': [
    {
      q: 'What is core decompression of the hip?',
      a: 'Core decompression is a procedure where small channels are drilled in the femoral head to relieve pressure and promote blood flow in early-stage AVN.'
    },
    {
      q: 'Who is suitable for core decompression?',
      a: 'It is used mainly for early-stage AVN, particularly when there is persistent hip pain.'
    },
    {
      q: 'Can core decompression avoid a hip replacement?',
      a: 'It can delay or avoid the need for a total hip replacement when done early.'
    }
  ],

  // ===================== SHOULDER =====================
  'shoulder-replacement-in-nagpur': [
    {
      q: 'What types of shoulder replacement are there?',
      a: 'The two main types are total shoulder replacement and reverse shoulder replacement. Which one is suitable depends on your condition, especially the state of the rotator cuff.'
    },
    {
      q: 'When is shoulder replacement recommended?',
      a: 'It is recommended for severe shoulder arthritis, a rotator cuff tear with arthritis, complex fractures, or when earlier shoulder surgery has failed.'
    },
    {
      q: 'What are the benefits of shoulder replacement?',
      a: 'Patients can expect reduced shoulder pain, better range of motion, improved strength and a better quality of life.'
    }
  ],

  'shoulder-dislocation-treatment-in-nagpur': [
    {
      q: 'How is a dislocated shoulder treated?',
      a: 'Treatment usually begins with closed reduction, which is non-surgical repositioning of the joint, followed by a sling or brace and physiotherapy to strengthen the shoulder.'
    },
    {
      q: 'When is surgery needed for shoulder dislocation?',
      a: 'Surgery is considered for recurrent dislocations, to stabilise the shoulder and prevent further episodes.'
    },
    {
      q: 'When should I seek immediate care for a shoulder injury?',
      a: 'Seek care promptly if the shoulder looks visibly deformed, there is severe pain or swelling, or you cannot move the arm.'
    }
  ],

  'shoulder-arthroscopy-in-nagpur': [
    {
      q: 'What can be treated with shoulder arthroscopy?',
      a: 'Shoulder arthroscopy can be used for labral repair, rotator cuff repair and subacromial decompression, as well as to diagnose the cause of persistent shoulder pain.'
    },
    {
      q: 'Is shoulder arthroscopy a day-care procedure?',
      a: 'Yes, it is usually performed as a day-care procedure.'
    },
    {
      q: 'What are the advantages of shoulder arthroscopy?',
      a: 'It uses small incisions, so there is less pain and scarring and a quicker recovery than with open surgery.'
    }
  ],

  'rotator-cuff-tear-treatment-in-nagpur': [
    {
      q: 'What are the symptoms of a rotator cuff tear?',
      a: 'Common symptoms are difficulty lifting the arm, shoulder pain at night, and weakness in the arm.'
    },
    {
      q: 'What types of rotator cuff tears are there?',
      a: 'Tears can be partial, complete or degenerative.'
    },
    {
      q: 'When is surgery needed for a rotator cuff tear?',
      a: 'Surgery is usually considered when conservative treatment has failed to relieve pain and restore strength.'
    }
  ],

  'frozen-shoulder-treatment-in-nagpur': [
    {
      q: 'What are the stages of frozen shoulder?',
      a: 'Frozen shoulder develops through three stages: the freezing stage, the frozen stage and the thawing stage.'
    },
    {
      q: 'What are the symptoms of frozen shoulder?',
      a: 'The main symptoms are persistent stiffness, shoulder pain and loss of range of motion.'
    },
    {
      q: 'When should I see a specialist for frozen shoulder?',
      a: 'See a specialist if stiffness and pain continue, you are losing movement, or physiotherapy has not helped.'
    }
  ],

  'slap-tear-treatment-in-nagpur': [
    {
      q: 'What is a SLAP tear?',
      a: 'A SLAP tear is a tear of the labrum in the top (superior) part of the shoulder socket.'
    },
    {
      q: 'What are the symptoms of a SLAP tear?',
      a: 'Symptoms include clicking or locking sensations, reduced performance in sports, and pain when lifting or reaching.'
    },
    {
      q: 'How is a SLAP tear treated?',
      a: 'After the diagnosis is confirmed on MRI, treatment depends on the severity and may involve labral debridement or labral repair surgery.'
    }
  ],

  'shoulder-arthritis-treatment-in-nagpur': [
    {
      q: 'What types of shoulder arthritis are there?',
      a: 'The main types are osteoarthritis, rheumatoid arthritis and post-traumatic arthritis.'
    },
    {
      q: 'What are the signs of shoulder arthritis?',
      a: 'Signs include persistent joint pain, cracking sounds when moving the shoulder, reduced movement, and narrowing of the joint space on X-ray.'
    },
    {
      q: 'How is shoulder arthritis treated?',
      a: 'Treatment aims to control pain, improve shoulder function and slow joint degeneration. Shoulder replacement may be considered in advanced cases.'
    }
  ],

  // ===================== REGENERATIVE MEDICINE =====================
  'prp-therapy-in-nagpur': [
    {
      q: 'What is PRP therapy?',
      a: 'PRP stands for platelet-rich plasma. A small sample of your own blood is taken and spun in a machine to concentrate the platelets, and this concentrate is then injected into the injured joint or tendon to support healing.'
    },
    {
      q: 'Which conditions can PRP therapy help with?',
      a: 'PRP is commonly used for early knee arthritis, tendon problems such as tennis elbow, and some ligament and muscle injuries. Whether it suits you depends on your condition, which is assessed after examination and scans.'
    },
    {
      q: 'Is PRP therapy safe?',
      a: 'Because PRP is made from your own blood, the risk of rejection or allergic reaction is low. Mild pain or swelling at the injection site for a few days is common.'
    },
    {
      q: 'Will PRP work for everyone?',
      a: 'No. Response varies from person to person, and some patients need more than one injection. Your doctor will explain what result is realistic for your condition.'
    }
  ],

  'gfc-therapy-in-nagpur': [
    {
      q: 'What is GFC therapy?',
      a: 'GFC stands for growth factor concentrate. It is prepared from a small sample of your own blood and injected into the painful joint or tendon to reduce inflammation and support healing.'
    },
    {
      q: 'How is GFC different from PRP?',
      a: 'Both are made from your own blood. They are prepared by different processes, so the composition of the injection differs. Your doctor will advise which one is more suitable for your condition.'
    },
    {
      q: 'Which conditions is GFC therapy used for?',
      a: 'It is used for conditions such as early knee arthritis, cartilage-related pain, and tendon and ligament injuries.'
    },
    {
      q: 'Is GFC therapy a day-care procedure?',
      a: 'Yes. It is usually done as an outpatient procedure, and most patients go home the same day. Your doctor will tell you when you can resume normal activity.'
    }
  ],

  'goldic-therapy-in-nagpur': [
    {
      q: 'What is GOLDIC therapy?',
      a: 'GOLDIC is a regenerative treatment in which your own blood is processed to increase its natural anti-inflammatory proteins, and the processed serum is then injected into the painful joint.'
    },
    {
      q: 'Who may benefit from GOLDIC therapy?',
      a: 'It is mainly considered for patients with early to moderate joint arthritis, and for some tendon and ligament pain, who want to avoid or delay surgery.'
    },
    {
      q: 'Is GOLDIC therapy a replacement for knee replacement surgery?',
      a: 'No. It aims to reduce pain and inflammation in the earlier stages. Advanced arthritis with severe joint damage may still need surgery.'
    },
    {
      q: 'Are there side effects of GOLDIC therapy?',
      a: 'Because it uses your own blood, serious reactions are uncommon. Mild soreness or swelling at the injection site can occur. Your doctor will explain the risks before treatment.'
    }
  ],

  'adipose-stem-cell-therapy-in-nagpur': [
    {
      q: 'What is adipose stem cell therapy?',
      a: 'Adipose stem cell therapy uses cells taken from your own fat tissue. A small amount of fat is collected, processed, and injected into the affected joint to reduce pain and inflammation.'
    },
    {
      q: 'Who is adipose stem cell therapy suitable for?',
      a: 'It is mainly considered for patients with knee arthritis who want to delay or avoid joint replacement. Suitability is decided after examination and imaging.'
    },
    {
      q: 'Is adipose stem cell therapy a day-care procedure?',
      a: 'Usually yes. Fat is collected under local anaesthesia, processed, and injected during the same visit.'
    },
    {
      q: 'Can stem cell therapy regrow damaged cartilage?',
      a: 'Research is still ongoing. It can reduce pain and improve function in some patients, but it should not be expected to fully restore worn-out cartilage. Your doctor will discuss realistic expectations.'
    }
  ],

  // ===================== OTHER SERVICES =====================
  'fracture-and-trauma-treatment-in-nagpur': [
    {
      q: 'Does every fracture need surgery?',
      a: 'No. Stable fractures often heal well in a cast or splint. Fractures that are displaced, unstable, open (bone through the skin) or involve a joint usually need surgery with plates, screws or rods.'
    },
    {
      q: 'How long does a fracture take to heal?',
      a: 'Most fractures take around 6 to 12 weeks to heal, but this varies with the bone involved, your age, and your overall health.'
    },
    {
      q: 'When should I go to the emergency department after an injury?',
      a: 'Go immediately if the limb looks deformed, you cannot move it or bear weight, the pain is severe, there is numbness, or the bone is visible through the skin.'
    },
    {
      q: 'How can I help my fracture heal faster?',
      a: 'Follow your weight-bearing instructions, attend all follow-ups and physiotherapy, eat a balanced diet with enough protein, calcium and vitamin D, and avoid smoking.'
    }
  ],

  'foot-and-ankle-treatment-in-nagpur': [
    {
      q: 'What foot and ankle problems are treated?',
      a: 'Common problems include ankle sprains, ankle fractures, heel pain and plantar fasciitis, Achilles tendon problems, bunions and flat feet.'
    },
    {
      q: 'Does an ankle sprain need surgery?',
      a: 'Most sprains heal with rest, bracing and physiotherapy. Surgery is considered for repeated sprains with a feeling of instability, or severe ligament tears that do not improve with treatment.'
    },
    {
      q: 'Why does my heel hurt when I take my first steps in the morning?',
      a: 'This is a typical sign of plantar fasciitis, an inflammation of the tissue under the foot. It usually improves with stretching, proper footwear and physiotherapy.'
    },
    {
      q: 'When should I see a specialist for foot or ankle pain?',
      a: 'See a specialist if pain lasts more than a few weeks, you have repeated sprains, there is persistent swelling, or you have difficulty walking.'
    }
  ],

  'paediatric-orthopaedics-in-nagpur': [
    {
      q: 'What conditions does paediatric orthopaedics treat?',
      a: 'It covers bone and joint problems in children, such as clubfoot, hip dysplasia, bow legs and knock knees, fractures, flat feet, and persistent limping.'
    },
    {
      q: 'Do children\'s fractures heal faster than adults\'?',
      a: 'Yes, children\'s bones generally heal faster and can remodel as they grow. Injuries near the growth plate need specialist care to avoid problems with later growth.'
    },
    {
      q: 'Are flat feet in children a problem?',
      a: 'Many children have flexible flat feet that improve with age and need no treatment. Flat feet that are painful or stiff should be evaluated by a specialist.'
    },
    {
      q: 'When should I be concerned about how my child walks?',
      a: 'See a specialist if your child limps for more than a few days, complains of bone or joint pain, has a visibly different leg or foot, or walks much later than expected.'
    }
  ],

  'non-operative-spine-treatment-in-nagpur': [
    {
      q: 'Which spine problems can be treated without surgery?',
      a: 'Most cases of neck pain, lower back pain, sciatica, slipped disc and spondylosis improve with non-surgical treatment.'
    },
    {
      q: 'What does non-operative spine treatment include?',
      a: 'It may include medication, physiotherapy and targeted exercises, posture and lifestyle changes, and, when needed, injections to reduce nerve irritation.'
    },
    {
      q: 'Does a slipped disc always need surgery?',
      a: 'No. Most disc problems settle with non-surgical care. Surgery is considered only when there is severe nerve compression, weakness, or pain that does not improve with treatment.'
    },
    {
      q: 'Which back pain symptoms need urgent medical attention?',
      a: 'Seek urgent care for loss of bladder or bowel control, numbness around the groin or inner thighs, rapidly worsening leg weakness, or severe back pain after an injury.'
    }
  ],

  'hand-and-microsurgery-in-nagpur': [
    {
      q: 'What conditions are treated under hand surgery?',
      a: 'Hand surgery treats problems such as carpal tunnel syndrome, trigger finger, hand and wrist fractures, tendon and nerve injuries, and finger amputations.'
    },
    {
      q: 'What is microsurgery?',
      a: 'Microsurgery is surgery done under an operating microscope with very fine instruments. It is used to repair tiny nerves and blood vessels, for example when reattaching a cut-off finger.'
    },
    {
      q: 'What should I do if a finger is cut off?',
      a: 'Press on the wound with clean cloth to control bleeding. Wrap the cut-off part in clean, moist gauze, place it in a sealed plastic bag, and keep the bag on ice without direct contact with the ice. Go to hospital immediately.'
    },
    {
      q: 'Does carpal tunnel syndrome always need surgery?',
      a: 'No. Mild cases may improve with a wrist splint, medication and injections. Surgery is considered when symptoms persist or there is numbness or weakness in the hand.'
    }
  ]
};