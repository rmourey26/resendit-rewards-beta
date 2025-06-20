module package_registry::package_registry {
    use sui::object::{Self, UID};
    use sui::transfer;
    use sui::tx_context::{Self, TxContext};
    use sui::coin::{Self, Coin};
    use sui::sui::SUI;
    use sui::event;
    use sui::table::{Self, Table};
    use std::string::{Self, String};
    use std::vector;

    // Error codes
    const EInvalidPackageId: u64 = 0;
    const EInvalidAmount: u64 = 1;
    const EInvalidStatus: u64 = 2;
    const ENotAuthorized: u64 = 3;
    const EPackageNotFound: u64 = 4;
    const EInsufficientFunds: u64 = 5;

    // Package status enum
    const STATUS_ACTIVE: u8 = 0;
    const STATUS_PENDING_RETURN: u8 = 1;
    const STATUS_IN_TRANSIT_RETURN: u8 = 2;
    const STATUS_RETURNED: u8 = 3;

    // Package object - now with public visibility
    public struct Package has key, store {
        id: UID,
        package_id: String,
        name: String,
        status: u8,
        owner: address,
        reuse_count: u64,
        created_at: u64,
        updated_at: u64,
        reward_amount: u64,
        metadata: vector<u8>,
    }

    // Registry capability - gives admin rights
    public struct RegistryAdmin has key {
        id: UID,
    }

    // Registry object to track all packages
    public struct Registry has key {
        id: UID,
        packages: Table<String, address>, // Maps package_id to object ID
        version: u64,
    }

    // Events - all with public visibility
    public struct PackageCreated has copy, drop {
        package_id: String,
        owner: address,
        object_id: address,
    }

    public struct PackageStatusChanged has copy, drop {
        package_id: String,
        old_status: u8,
        new_status: u8,
    }

    public struct RewardPaid has copy, drop {
        package_id: String,
        recipient: address,
        amount: u64,
    }

    public struct BatchOperationCompleted has copy, drop {
        count: u64,
        operation_type: String,
    }

    // Initialize the registry - called once when the module is published
    fun init(ctx: &mut TxContext) {
        // Create and share the registry
        let registry = Registry {
            id: object::new(ctx),
            packages: table::new(ctx),
            version: 1,
        };
        transfer::share_object(registry);

        // Create and transfer the admin capability to the publisher
        let admin = RegistryAdmin {
            id: object::new(ctx),
        };
        transfer::transfer(admin, tx_context::sender(ctx));
    }

    // Create a new package - only callable by admin
    public entry fun create_package(
        _: &RegistryAdmin,
        registry: &mut Registry,
        package_id: vector<u8>,
        name: vector<u8>,
        reward_amount: u64,
        metadata: vector<u8>,
        ctx: &mut TxContext
    ) {
        let package_id_str = string::utf8(package_id);
        
        // Create the package object
        let package = Package {
            id: object::new(ctx),
            package_id: package_id_str,
            name: string::utf8(name),
            status: STATUS_ACTIVE,
            owner: tx_context::sender(ctx),
            reuse_count: 0,
            created_at: tx_context::epoch(ctx),
            updated_at: tx_context::epoch(ctx),
            reward_amount,
            metadata,
        };

        let package_addr = object::uid_to_address(&package.id);
        
        // Add to registry
        table::add(&mut registry.packages, package_id_str, package_addr);

        // Emit event
        event::emit(PackageCreated {
            package_id: package_id_str,
            owner: tx_context::sender(ctx),
            object_id: package_addr,
        });

        // Share the package object
        transfer::share_object(package);
    }

    // Request a package return
    public entry fun request_return(
        package: &mut Package,
        ctx: &mut TxContext
    ) {
        let old_status = package.status;
        assert!(old_status == STATUS_ACTIVE, EInvalidStatus);
        
        package.status = STATUS_PENDING_RETURN;
        package.updated_at = tx_context::epoch(ctx);

        event::emit(PackageStatusChanged {
            package_id: package.package_id,
            old_status,
            new_status: STATUS_PENDING_RETURN,
        });
    }

    // Process return and pay reward
    public entry fun process_return(
        package: &mut Package,
        payment: &mut Coin<SUI>,
        recipient: address,
        ctx: &mut TxContext
    ) {
        assert!(package.status == STATUS_PENDING_RETURN, EInvalidStatus);
        assert!(coin::value(payment) >= package.reward_amount, EInvalidAmount);

        // Update package status
        let old_status = package.status;
        package.status = STATUS_IN_TRANSIT_RETURN;
        package.updated_at = tx_context::epoch(ctx);

        // Pay reward
        let reward = coin::split(payment, package.reward_amount, ctx);
        transfer::public_transfer(reward, recipient);

        event::emit(PackageStatusChanged {
            package_id: package.package_id,
            old_status,
            new_status: STATUS_IN_TRANSIT_RETURN,
        });

        event::emit(RewardPaid {
            package_id: package.package_id,
            recipient,
            amount: package.reward_amount,
        });
    }

    // Complete return process
    public entry fun complete_return(
        package: &mut Package,
        ctx: &mut TxContext
    ) {
        assert!(package.status == STATUS_IN_TRANSIT_RETURN, EInvalidStatus);
        
        let old_status = package.status;
        package.status = STATUS_RETURNED;
        package.updated_at = tx_context::epoch(ctx);
        package.reuse_count = package.reuse_count + 1;

        event::emit(PackageStatusChanged {
            package_id: package.package_id,
            old_status,
            new_status: STATUS_RETURNED,
        });
    }

    // Reactivate a returned package
    public entry fun reactivate_package(
        _: &RegistryAdmin,
        package: &mut Package,
        ctx: &mut TxContext
    ) {
        assert!(package.status == STATUS_RETURNED, EInvalidStatus);
        
        let old_status = package.status;
        package.status = STATUS_ACTIVE;
        package.updated_at = tx_context::epoch(ctx);

        event::emit(PackageStatusChanged {
            package_id: package.package_id,
            old_status,
            new_status: STATUS_ACTIVE,
        });
    }

    // Update reward amount
    public entry fun update_reward(
        _: &RegistryAdmin,
        package: &mut Package,
        new_reward: u64,
        ctx: &mut TxContext
    ) {
        package.reward_amount = new_reward;
        package.updated_at = tx_context::epoch(ctx);
    }

    // Batch operation: Request returns for multiple packages
    // Note: In Move, we can't pass vectors of references, so we use multiple individual calls
    public entry fun batch_request_return_2(
        package1: &mut Package,
        package2: &mut Package,
        ctx: &mut TxContext
    ) {
        request_return(package1, ctx);
        request_return(package2, ctx);
        
        event::emit(BatchOperationCompleted {
            count: 2,
            operation_type: string::utf8(b"request_return"),
        });
    }

    public entry fun batch_request_return_3(
        package1: &mut Package,
        package2: &mut Package,
        package3: &mut Package,
        ctx: &mut TxContext
    ) {
        request_return(package1, ctx);
        request_return(package2, ctx);
        request_return(package3, ctx);
        
        event::emit(BatchOperationCompleted {
            count: 3,
            operation_type: string::utf8(b"request_return"),
        });
    }

    // Batch operation: Process returns for multiple packages
    public entry fun batch_process_return_2(
        package1: &mut Package,
        package2: &mut Package,
        payment: &mut Coin<SUI>,
        recipient: address,
        ctx: &mut TxContext
    ) {
        // Calculate total reward needed
        let total_reward = package1.reward_amount + package2.reward_amount;
        assert!(coin::value(payment) >= total_reward, EInsufficientFunds);

        // Process each package
        process_return(package1, payment, recipient, ctx);
        process_return(package2, payment, recipient, ctx);
        
        event::emit(BatchOperationCompleted {
            count: 2,
            operation_type: string::utf8(b"process_return"),
        });
    }

    public entry fun batch_process_return_3(
        package1: &mut Package,
        package2: &mut Package,
        package3: &mut Package,
        payment: &mut Coin<SUI>,
        recipient: address,
        ctx: &mut TxContext
    ) {
        // Calculate total reward needed
        let total_reward = package1.reward_amount + package2.reward_amount + package3.reward_amount;
        assert!(coin::value(payment) >= total_reward, EInsufficientFunds);

        // Process each package
        process_return(package1, payment, recipient, ctx);
        process_return(package2, payment, recipient, ctx);
        process_return(package3, payment, recipient, ctx);
        
        event::emit(BatchOperationCompleted {
            count: 3,
            operation_type: string::utf8(b"process_return"),
        });
    }

    // Batch operation: Complete returns for multiple packages
    public entry fun batch_complete_return_2(
        package1: &mut Package,
        package2: &mut Package,
        ctx: &mut TxContext
    ) {
        complete_return(package1, ctx);
        complete_return(package2, ctx);
        
        event::emit(BatchOperationCompleted {
            count: 2,
            operation_type: string::utf8(b"complete_return"),
        });
    }

    public entry fun batch_complete_return_3(
        package1: &mut Package,
        package2: &mut Package,
        package3: &mut Package,
        ctx: &mut TxContext
    ) {
        complete_return(package1, ctx);
        complete_return(package2, ctx);
        complete_return(package3, ctx);
        
        event::emit(BatchOperationCompleted {
            count: 3,
            operation_type: string::utf8(b"complete_return"),
        });
    }

    // Batch operation: Reactivate multiple packages
    public entry fun batch_reactivate_2(
        admin_cap: &RegistryAdmin,
        package1: &mut Package,
        package2: &mut Package,
        ctx: &mut TxContext
    ) {
        reactivate_package(admin_cap, package1, ctx);
        reactivate_package(admin_cap, package2, ctx);
        
        event::emit(BatchOperationCompleted {
            count: 2,
            operation_type: string::utf8(b"reactivate"),
        });
    }

    public entry fun batch_reactivate_3(
        admin_cap: &RegistryAdmin,
        package1: &mut Package,
        package2: &mut Package,
        package3: &mut Package,
        ctx: &mut TxContext
    ) {
        reactivate_package(admin_cap, package1, ctx);
        reactivate_package(admin_cap, package2, ctx);
        reactivate_package(admin_cap, package3, ctx);
        
        event::emit(BatchOperationCompleted {
            count: 3,
            operation_type: string::utf8(b"reactivate"),
        });
    }

    // Getters - all public functions
    public fun get_package_id(package: &Package): String {
        package.package_id
    }

    public fun get_status(package: &Package): u8 {
        package.status
    }

    public fun get_reuse_count(package: &Package): u64 {
        package.reuse_count
    }

    public fun get_owner(package: &Package): address {
        package.owner
    }

    public fun get_reward_amount(package: &Package): u64 {
        package.reward_amount
    }

    public fun get_metadata(package: &Package): vector<u8> {
        package.metadata
    }

    public fun get_name(package: &Package): String {
        package.name
    }

    public fun get_created_at(package: &Package): u64 {
        package.created_at
    }

    public fun get_updated_at(package: &Package): u64 {
        package.updated_at
    }
}
