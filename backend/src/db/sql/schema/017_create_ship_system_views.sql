CREATE VIEW ship_system_versions_full AS
SELECT
    ssv.id AS ship_system_version_id,
    ss.code AS ship_system_code,
    ssi_img.file_path AS ship_system_image_file_path,

    mv.id AS mod_version_id,
    mv.major,
    mv.minor,
    mv.patch,

    m.id AS mod_id,
    m.display_name AS mod_name,

    ssi.id AS ship_system_instance_id,
    ssi.ship_system_id,
    ssi.data_hash,

    ssd.display_name,
    ssdesc.text1,
    ssdesc.text2,
    ssdesc.text3
FROM ship_system_versions ssv
LEFT JOIN ship_systems ss ON ssv.ship_system_id = ss.id
LEFT JOIN images ssi_img ON ssv.ship_system_image_id = ssi_img.id
LEFT JOIN mod_versions mv ON ssv.mod_version_id = mv.id
LEFT JOIN mods m ON mv.mod_id = m.id
LEFT JOIN ship_system_instances ssi ON ssv.ship_system_instance_id = ssi.id
LEFT JOIN ship_system_data ssd ON ssi.id = ssd.ship_system_instance_id
LEFT JOIN ship_system_descs ssdesc ON ssi.id = ssdesc.ship_system_instance_id;