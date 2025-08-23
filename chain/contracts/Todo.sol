// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

contract Todo {
    struct Task {
        uint256 id;
        string text;
        bool completed;
    }

    mapping(address => Task[]) private _tasks;

    event TaskAdded(address indexed owner, uint256 id, string text);
    event TaskToggled(address indexed owner, uint256 id, bool completed);
    event TaskRemoved(address indexed owner, uint256 id);

    function addTask(string calldata text) external {
        require(bytes(text).length > 0, "Empty task");
        uint256 id = _tasks[msg.sender].length;
        _tasks[msg.sender].push(Task({ id: id, text: text, completed: false }));
        emit TaskAdded(msg.sender, id, text);
    }

    function getMyTasks() external view returns (Task[] memory) {
        return _tasks[msg.sender];
    }

    function toggle(uint256 id) external {
        require(id < _tasks[msg.sender].length, "Invalid id");
        Task storage t = _tasks[msg.sender][id];
        t.completed = !t.completed;
        emit TaskToggled(msg.sender, id, t.completed);
    }

    function remove(uint256 id) external {
        uint256 len = _tasks[msg.sender].length;
        require(id < len, "Invalid id");

        // swap & pop so ids stay dense
        uint256 last = len - 1;
        if (id != last) {
            _tasks[msg.sender][id] = _tasks[msg.sender][last];
            _tasks[msg.sender][id].id = id;
        }
        _tasks[msg.sender].pop();
        emit TaskRemoved(msg.sender, id);
    }
}
